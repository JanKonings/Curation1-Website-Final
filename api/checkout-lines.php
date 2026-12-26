<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require __DIR__ . '/../includes/catalog.php';
require __DIR__ . '/../includes/checkout-lines.php';

function checkoutResponse(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    checkoutResponse(405, ['error' => 'Please submit your cart from the checkout button.']);
}

// Limit request size and validate on the server. Never trust a browser's
// price, variant ID, mode, or release clock.
$body = file_get_contents('php://input', false, null, 0, 65537);
if ($body === false || strlen($body) > 65536) {
    checkoutResponse(413, ['error' => 'Your cart is too large.']);
}

try {
    $input = json_decode($body, true, 32, JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    checkoutResponse(400, ['error' => 'Invalid cart data.']);
}
if (!is_array($input) || !isset($input['items']) || !is_array($input['items'])) {
    checkoutResponse(400, ['error' => 'Invalid cart data.']);
}

try {
    $lines = buildCheckoutLines($input['items'], $slashReleased);
    checkoutResponse(200, ['lines' => $lines]);
} catch (DomainException $e) {
    checkoutResponse(422, ['error' => $e->getMessage()]);
}
