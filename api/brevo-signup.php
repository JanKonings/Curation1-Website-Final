<?php
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    require_once __DIR__ . '/../includes/brevo-config.php';
    $listId = 3;
    $email = $_POST['email'] ?? '';
    $phone = $_POST['phone'] ?? '';
    $smsOptIn = isset($_POST['smsOptIn']) && $_POST['smsOptIn'] == '1';

    
    // Validate
    if (!$email) {
        http_response_code(400);
        echo "Missing email";
        exit;
    }

    $apiKey = brevoApiKey();
    if ($apiKey === '') {
        error_log('Brevo signup: BREVO_API_KEY is not configured.');
        http_response_code(503);
        echo "Signup temporarily unavailable";
        exit;
    }

    $attributes = [];

    if ($smsOptIn && $phone) {
        // Only attach phone if they consented to SMS marketing
        $attributes['SMS'] = $phone;
        $attributes['SMS_MARKETING'] = true;   // custom attribute in Brevo
    } else {
        $attributes['SMS_MARKETING'] = false;
    }
    
    // Build data
    $data = [
        'email'         => $email,
        'attributes'    => $attributes,
        'listIds'       => [$listId],
        'updateEnabled' => true,
    ];
    
    // cURL call
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, "https://api.brevo.com/v3/contacts");
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "api-key: $apiKey", 
        "Content-Type: application/json",
        "Accept: application/json"
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_errno($ch);
    curl_close($ch);
    
    if ($http_code === 201 || $http_code === 204) {
        echo "Success";
    } else {
        // Keep credentials and contact information out of logs and responses.
        $errorBody = is_string($response) ? json_decode($response, true) : null;
        $brevoCode = is_array($errorBody) ? ($errorBody['code'] ?? '') : '';
        if (!is_string($brevoCode) || !preg_match('/^[a-zA-Z0-9_-]{1,80}$/D', $brevoCode)) {
            $brevoCode = 'none';
        }
        // Do not force-merge contacts when an SMS number conflicts with an
        // existing record. Let the visitor choose email-only signup instead.
        if ($http_code === 400 && $brevoCode === 'duplicate_parameter' && $smsOptIn && $phone) {
            http_response_code(409);
            echo 'SMS_CONFLICT';
            exit;
        }
        $brevoMessage = is_array($errorBody) ? ($errorBody['message'] ?? '') : '';
        $ipRestricted = is_string($brevoMessage)
            && preg_match('/(?:ip address|ip restriction|ip allowlist)/i', $brevoMessage)
            && preg_match('/(?:unrecogni[sz]ed|unauthori[sz]ed|not (?:allowed|authori[sz]ed)|whitelist|allowlist)/i', $brevoMessage);
        $diagnostic = 'upstream HTTP ' . $http_code . '; cURL error ' . $curlError . '; Brevo code ' . $brevoCode;
        if ($ipRestricted) {
            $diagnostic .= '; possible IP authorization restriction';
        }
        error_log('Brevo signup failed (' . $diagnostic . ').');
        http_response_code(502);
        // Expose only sanitized diagnostic fields when running locally with php -S.
        $localDebug = PHP_SAPI === 'cli-server'
            && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)
            && preg_match('/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/iD', $_SERVER['HTTP_HOST'] ?? '');
        echo $localDebug ? "Signup failed ($diagnostic)" : "Signup failed";
    }
