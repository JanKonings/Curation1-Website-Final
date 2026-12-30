<?php
include __DIR__ . '/../includes/session.php';
require __DIR__ . '/../includes/catalog.php';
$cartCatalog = [];
foreach ($catalog as $key => $item) {
    $cartCatalog[$key] = [
        'title' => $item['title'],
        'price' => $item['price'],
        'image' => $item['images'][0],
    ];
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Cart</title>
    <link rel="icon" href="/favicon.ico?v=4" type="image/x-icon">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=4">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=4">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=4">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" type="text/css" href="/assets/css/tokens.css?v=3">
    <link rel="stylesheet" type="text/css" href="/assets/css/siteHeader.css?v=10">
    <link rel="stylesheet" type="text/css" href="/assets/css/cart.css?v=10">
    <link rel="stylesheet" href="/assets/css/studio.css?v=8">
    <script src="https://code.jquery.com/jquery-3.7.1.js" integrity="sha256-eKhayi8LEQwp4NKxN+CfCh+3qOVUtJn3QNZ0TciWLP4=" crossorigin="anonymous"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <script src="/assets/js/cartUtils.js?v=7"></script>
</head>
<body class="studioPage">
    <?php include __DIR__ . '/../includes/site-header.php'; ?>

    <div class="cartContainer">
        <h1 id="cartHeader">your cart</h1>
        <div class="shopItems"></div>
        <div class="finalize">
            <div class="subtotal"></div>
            <button type="button" id="checkout">CHECKOUT</button>
        </div>
        <div class="cartStatus"></div>
    </div>

    <script type="application/json" id="cartCatalog"><?= json_encode($cartCatalog, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?></script>
    <script src="/assets/js/shopifyStorefront.js?v=1"></script>
    <script src="/assets/js/cart.js?v=13"></script>
</body>
</html>
