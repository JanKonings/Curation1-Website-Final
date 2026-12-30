<?php
include __DIR__ . '/../includes/session.php';
require __DIR__ . '/../includes/catalog.php';
require __DIR__ . '/../includes/checkout-lines.php';
$key = $_GET['product'] ?? '';
if (!is_string($key) || !isset($catalog[$key])) {
    header('Location: /pages/collection.php');
    exit;
}
$product = $catalog[$key];
// The final gallery slide is the product-specific measurement chart.
$sizeChart = $product['images'][array_key_last($product['images'])];
$waistSizes = $key === 'overstock'
    ? array_values(array_unique(array_map(fn($size) => (int) explode('-', $size)[0], array_keys(OVERSTOCK_VARIANTS))))
    : [28, 30, 32, 34, 36];
// Midnight uses size-specific inventory. Every size of a Slash color uses
// the same Shopify bundle, whose inventory is backed by the shared pool.
$stockVariants = $key === 'overstock' ? OVERSTOCK_VARIANTS : ['all' => SLASH_PREORDER_VARIANTS[$key]];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= htmlspecialchars($product['title']) ?> | Curation1</title>
    <link rel="icon" href="/favicon.ico?v=4" type="image/x-icon">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=4">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=4">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=4">
    <link rel="stylesheet" href="/assets/css/tokens.css?v=3">
    <link rel="stylesheet" href="/assets/css/siteHeader.css?v=10">
    <link rel="stylesheet" href="/assets/css/shop.css?v=7">
    <link rel="stylesheet" href="/assets/css/catalog.css?v=37">
    <link rel="stylesheet" href="/assets/css/studio.css?v=8">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <script src="/assets/js/cartUtils.js?v=7" defer></script>
    <script src="/assets/js/shopifyStorefront.js?v=1" defer></script>
    <script src="/assets/js/productPreview.js?v=13" defer></script>
</head>
<body class="productPreview studioPage<?= $key === 'overstock' ? ' productPreview--midnight' : '' ?>">
    <?php include __DIR__ . '/../includes/site-header.php'; ?>
    <audio id="straw" preload="auto" src="/assets/audio/straw.mp3"></audio>
    <div class="productCornerLogo" aria-hidden="true">
        <img src="/assets/images/logoRed.webp" width="800" height="580" alt="">
    </div>
    <main class="productPage">
        <div id="shopContainer">
            <div class="productGallery">
                <div class="imageContainer" data-images="<?= htmlspecialchars(json_encode($product['images']), ENT_QUOTES, 'UTF-8') ?>">
                    <img id="shopImg" src="<?= $product['images'][0] ?>" alt="<?= htmlspecialchars($product['title'], ENT_QUOTES) ?>">
                    <button type="button" class="navButton prevButton" aria-label="Previous photo"><img src="/assets/images/arrowLeft.svg" alt=""></button>
                    <button type="button" class="navButton nextButton" aria-label="Next photo"><img src="/assets/images/arrowRight.svg" alt=""></button>
                    <div class="itemAdded" aria-hidden="true">
                        <div class="diagonal-text">
                            <?php foreach (str_split('ADDED TO CART') as $step => $character): ?>
                                <?php if ($character === ' '): ?><span class="space" style="--step: <?= $step ?>"></span><?php else: ?><span style="--step: <?= $step ?>"><?= $character ?></span><?php endif; ?>
                            <?php endforeach; ?>
                        </div>
                    </div>
                </div>
                <p class="galleryCount" aria-live="polite">1 / <?= count($product['images']) ?></p>
            </div>
            <form id="shopForm" data-product-key="<?= htmlspecialchars($key, ENT_QUOTES) ?>" data-mode="<?= strtolower($product['mode']) ?>" data-stock-variants="<?= htmlspecialchars(json_encode($stockVariants), ENT_QUOTES, 'UTF-8') ?>" onsubmit="return false">
                <h1><?= htmlspecialchars($product['title']) ?></h1>
                <h4>(<?= htmlspecialchars($product['mode']) ?>)</h4>
                <h2 id="price">$<?= number_format($product['price'], 2) ?> USD</h2>
                <fieldset class="previewSizes">
                    <legend>waist</legend>
                    <div class="sizeOptions">
                        <?php foreach ($waistSizes as $size): ?>
                            <input type="radio" name="waist" id="waist<?= $size ?>" value="<?= $size ?>" class="customRadio"><label for="waist<?= $size ?>"><?= $size ?></label>
                        <?php endforeach; ?>
                    </div>
                </fieldset>
                <fieldset class="previewSizes">
                    <legend>inseam</legend>
                    <div class="sizeOptions">
                        <?php foreach ([30, 32] as $size): ?>
                            <input type="radio" name="inseam" id="inseam<?= $size ?>" value="<?= $size ?>" class="customRadio"><label for="inseam<?= $size ?>"><?= $size ?></label>
                        <?php endforeach; ?>
                    </div>
                </fieldset>
                <?php if ($localReleasePreview || !$slashReleased): ?>
                    <?php
                    $remaining = $localReleasePreview ? 2 : max(0, $slashDrop->getTimestamp() - time());
                    $countdown = sprintf('%02d:%02d:%02d:%02d', intdiv($remaining, 86400), intdiv($remaining % 86400, 3600), intdiv($remaining % 3600, 60), $remaining % 60);
                    ?>
                    <button type="button" id="addToCart" class="releaseCountdown" data-drop-at="<?= $slashDrop->getTimestamp() * 1000 ?>"<?= $localReleasePreview ? ' data-preview-countdown-ms="2000"' : '' ?> disabled aria-label="Countdown to January 1 at noon Pacific time"><?= $countdown ?></button>
                <?php else: ?>
                    <button type="button" id="addToCart" disabled>CHECKING STOCK...</button>
                <?php endif; ?>
                <button type="button" id="openSizeChart" aria-haspopup="dialog" aria-controls="sizeChartDialog">size chart</button>
                <?php if (!empty($product['details'])): ?>
                    <div id="purchaseInfo">
                        <?php foreach ($product['details'] as $line): ?>
                            <p><?= htmlspecialchars($line) ?></p>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </form>
        </div>
    </main>
    <dialog id="sizeChartDialog" aria-labelledby="sizeChartTitle">
        <div class="sizeChartPanel">
            <header class="sizeChartHeader">
                <h2 id="sizeChartTitle">size chart</h2>
                <button type="button" id="closeSizeChart" aria-label="Close size chart" autofocus>&times;</button>
            </header>
            <div class="sizeChartArt">
                <img class="sizeChartImage" data-src="<?= htmlspecialchars($sizeChart, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($product['title'], ENT_QUOTES, 'UTF-8') ?> size chart and measurements">
                <canvas class="sizeChartNinja" width="480" height="300" aria-hidden="true"></canvas>
            </div>
        </div>
    </dialog>
</body>
</html>
