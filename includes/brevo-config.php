<?php

function brevoApiKey(): string
{
    // Production credentials take precedence over local development settings.
    $key = getenv('BREVO_API_KEY');
    if (is_string($key) && trim($key) !== '') {
        return trim($key);
    }

    $siteRoot = dirname(__DIR__);
    $configFiles = [
        // SiteGround: sibling of public_html, never publicly accessible.
        dirname($siteRoot) . '/private/brevo-config.php',
        // Local development: ignored PHP credential file in the project.
        $siteRoot . '/.env.php',
    ];
    foreach ($configFiles as $file) {
        if (!is_file($file)) {
            continue;
        }
        $config = require $file;
        $key = is_array($config) ? ($config['BREVO_API_KEY'] ?? '') : '';
        if (is_string($key) && trim($key) !== '') {
            return trim($key);
        }
    }

    return '';
}
