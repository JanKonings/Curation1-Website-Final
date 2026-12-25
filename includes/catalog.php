<?php
// The release time is defined once and is independent of the server's timezone.
$slashDrop = new DateTimeImmutable('2027-01-01 12:00:00', new DateTimeZone('America/Los_Angeles'));
// Local UI testing only. The ignored marker is never part of the deployed code,
// and the preview is accepted exclusively on loopback requests to a local host.
$localReleasePreview = is_file(__DIR__ . '/../.local-release-preview')
    && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)
    && preg_match('/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/iD', $_SERVER['HTTP_HOST'] ?? '') === 1;
$slashDisplayDropTimestamp = $localReleasePreview ? 0 : $slashDrop->getTimestamp();
$slashReleased = time() >= $slashDisplayDropTimestamp;

// Slash cutouts are derived from the supplied product photos; the Overstock
// listing still uses the previous collection imagery pending confirmation.
$catalog = [
    'blue' => [
        'label' => 'Blue',
        'title' => 'SLASH BLUE DENIM',
        'mode' => 'PREORDER',
        'price' => 200,
        'images' => ['/assets/images/slash/blue/front.webp', '/assets/images/slash/blue/back.webp'],
        'details' => [
            '15oz Indigo Slub Denim',
            'straight leg, slight bootcut, made in NYC',
            'Preorder, please allow 8-10 weeks for shipping',
        ],
    ],
    'black' => [
        'label' => 'Black',
        'title' => 'SLASH BLACK DENIM',
        'mode' => 'PREORDER',
        'price' => 200,
        'images' => ['/assets/images/slash/black/front.webp', '/assets/images/slash/black/back.webp'],
        'details' => [
            '22oz Black Bull Slub Denim',
            'straight leg, slight bootcut, made in NYC',
            'Preorder, please allow 8-10 weeks for shipping',
        ],
    ],
    'overstock' => [
        'label' => 'Overstock',
        'title' => 'OVERSTOCK',
        'mode' => 'PREMADE',
        'price' => 200,
        'images' => array_map(fn($n) => "/assets/images/midnight{$n}.webp", range(1, 4)),
        'collectionImage' => '/assets/images/midnight2.webp',
        'details' => [
            '14.5oz black bull selvedge denim',
            'fabric and trims sourced from japan',
            'wide leg, slight flare, made in NYC',
            'premade, please allow 7 business days to ship',
        ],
    ],
];
