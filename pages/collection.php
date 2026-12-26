<?php
include __DIR__ . '/../includes/session.php';
require __DIR__ . '/../includes/catalog.php';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Shop | Curation1</title>
    <link rel="icon" href="/favicon.ico">
    <link rel="stylesheet" href="/assets/css/tokens.css?v=3">
    <link rel="stylesheet" href="/assets/css/siteHeader.css?v=6">
    <link rel="stylesheet" href="/assets/css/catalog.css?v=20">
    <link rel="stylesheet" href="/assets/css/studio.css?v=1">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <script src="/assets/js/cartUtils.js?v=6" defer></script>
</head>
<body class="studioPage">
    <?php include __DIR__ . '/../includes/site-header.php'; ?>
    <main class="collectionPage" aria-label="Denim collection">
        <div class="collectionGrid">
            <?php foreach ($catalog as $key => $item): ?>
                <a class="collectionCard collectionCard--<?= $key ?>" href="/pages/product.php?product=<?= $key ?>">
                    <div class="collectionPhoto">
                        <img src="<?= $item['collectionImage'] ?? $item['images'][0] ?>" alt="" decoding="async">
                    </div>
                    <h2><?= htmlspecialchars($item['title']) ?></h2>
                    <span class="collectionMode"><?= $item['mode'] === 'PREORDER' ? 'slash · preorder' : 'yoked · premade' ?></span>
                    <span class="collectionPrice">$<?= number_format($item['price']) ?> USD</span>
                </a>
            <?php endforeach; ?>
        </div>
    </main>
</body>
</html>
