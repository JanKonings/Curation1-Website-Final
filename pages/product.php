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
$waistSizes = $key === 'overstock'
    ? array_values(array_unique(array_map(fn($size) => (int) explode('-', $size)[0], array_keys(OVERSTOCK_VARIANTS))))
    : [28, 30, 32, 34, 36];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= htmlspecialchars($product['title']) ?> | Curation1</title>
    <link rel="icon" href="/favicon.ico">
    <link rel="stylesheet" href="/assets/css/tokens.css?v=3">
    <link rel="stylesheet" href="/assets/css/siteHeader.css?v=6">
    <link rel="stylesheet" href="/assets/css/shop.css?v=7">
    <link rel="stylesheet" href="/assets/css/catalog.css?v=20">
    <link rel="stylesheet" href="/assets/css/studio.css?v=1">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <script src="/assets/js/cartUtils.js?v=7" defer></script>
    <script src="/assets/js/shopifyStorefront.js?v=1" defer></script>
    <script src="/assets/js/productPreview.js?v=6" defer></script>
</head>
<body class="productPreview studioPage">
    <?php include __DIR__ . '/../includes/site-header.php'; ?>
    <audio id="straw" preload="auto" src="/assets/audio/straw.mp3"></audio>
    <main class="productPage">
        <?php if ($key === 'overstock'): ?>
            <img class="productWordmark" src="/assets/images/MIDNIGHT.svg" width="1097" height="615" alt="" aria-hidden="true">
        <?php else: ?>
            <svg class="productWordmark productWordmark--slash" viewBox="-40 -55 1177 725" aria-hidden="true" focusable="false">
                <text x="548.5" y="307.5" dominant-baseline="middle" text-anchor="middle" transform="rotate(-25 548.5 307.5)" textLength="850" lengthAdjust="spacingAndGlyphs">SLASH</text>
            </svg>
        <?php endif; ?>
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
            <form id="shopForm" data-product-key="<?= htmlspecialchars($key, ENT_QUOTES) ?>" data-mode="<?= strtolower($product['mode']) ?>" <?php if ($key === 'overstock'): ?>data-stock-variants="<?= htmlspecialchars(json_encode(OVERSTOCK_VARIANTS), ENT_QUOTES, 'UTF-8') ?>"<?php endif; ?> onsubmit="return false">
                <h1><?= htmlspecialchars($product['title']) ?></h1>
                <h4>(<?= htmlspecialchars($product['mode']) ?>)</h4>
                <h2 id="price">$<?= number_format($product['price']) ?> USD</h2>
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
                <?php if (!$slashReleased): ?>
                    <?php
                    $remaining = max(0, $slashDrop->getTimestamp() - time());
                    $countdown = sprintf('%02d:%02d:%02d:%02d', intdiv($remaining, 86400), intdiv($remaining % 86400, 3600), intdiv($remaining % 3600, 60), $remaining % 60);
                    ?>
                    <button type="button" id="addToCart" class="releaseCountdown" data-drop-at="<?= $slashDrop->getTimestamp() * 1000 ?>" disabled aria-label="Countdown to January 1 at noon Pacific time"><?= $countdown ?></button>
                <?php else: ?>
                    <button type="button" id="addToCart"<?= $key === 'overstock' ? ' disabled' : '' ?>><?= $key === 'overstock' ? 'CHECKING STOCK...' : 'ADD TO CART' ?></button>
                <?php endif; ?>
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
</body>
</html>
