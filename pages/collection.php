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
    <link rel="icon" href="/favicon.ico?v=4" type="image/x-icon">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=4">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=4">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=4">
    <link rel="stylesheet" href="/assets/css/tokens.css?v=3">
    <link rel="stylesheet" href="/assets/css/siteHeader.css?v=10">
    <link rel="stylesheet" href="/assets/css/catalog.css?v=31">
    <link rel="stylesheet" href="/assets/css/studio.css?v=8">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <script src="/assets/js/cartUtils.js?v=7" defer></script>
</head>
<body class="studioPage">
    <?php include __DIR__ . '/../includes/site-header.php'; ?>
    <main class="collectionPage">
        <h1 class="srOnly">Shop</h1>
        <ul class="collectionGrid">
            <?php foreach ($catalog as $key => $item): ?>
            <li>
                <a class="collectionCard" href="/pages/product.php?product=<?= $key ?>">
                    <div class="collectionPhotoPanel">
                        <img class="collectionPhoto" src="<?= $item['collectionImage'] ?? $item['images'][0] ?>" alt="" decoding="async">
                    </div>
                    <h2><?= htmlspecialchars($item['title']) ?></h2>
                    <p>$<?= number_format($item['price'], 2) ?> usd <span class="collectionMode">&middot; <?= strtolower($item['mode']) ?></span></p>
                </a>
            </li>
            <?php endforeach; ?>
        </ul>
    </main>
</body>
</html>
