<?php
// SiteGround must not serve a stale pre-drop version of these pages.
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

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
        'title' => 'SLASH DENIM INDIGO',
        'mode' => 'PREORDER',
        'price' => 200,
        'images' => ['/assets/images/slash/blue/front.webp', '/assets/images/slash/blue/back.webp', '/assets/images/slash/size-chart-indigo.webp?v=1'],
        'collectionImage' => '/assets/images/shop/slash-indigo.webp?v=2',
        'details' => [
            '15oz Indigo Slub Selvedge Denim',
            'straight leg, slight bootcut, made in NYC',
            'Preorder, please allow 8-10 weeks for shipping',
        ],
    ],
    'black' => [
        'title' => 'SLASH DENIM BLACK',
        'mode' => 'PREORDER',
        'price' => 220,
        'images' => ['/assets/images/slash/black/front.webp', '/assets/images/slash/black/back.webp', '/assets/images/slash/size-chart.webp?v=1'],
        'collectionImage' => '/assets/images/shop/slash-black.webp?v=2',
        'details' => [
            '22oz Black Bull Slub Selvedge Denim',
            'straight leg, slight bootcut, made in NYC',
            'Preorder, please allow 10-12 weeks for shipping',
        ],
    ],
    'overstock' => [
        'title' => 'YOKE MIDNIGHT OVERSTOCK',
        'mode' => 'PREMADE',
        'price' => 200,
        // Web-ready gallery copies; the full-resolution originals stay intact.
        'images' => array_map(fn($n) => "/assets/images/midnight/gallery{$n}.webp", range(1, 4)),
        'collectionImage' => '/assets/images/shop/midnight.webp',
        'details' => [
            '14.5oz black bull selvedge denim',
            'fabric and trims sourced from japan',
            'wide leg, slight flare, made in NYC',
            'premade, please allow 7 business days to ship',
        ],
    ],
];
