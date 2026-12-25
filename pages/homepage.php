<?php include __DIR__ . '/../includes/session.php'; ?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home Page</title>
    <link rel="icon" href="/favicon.ico" type="image/x-icon">
    <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png?v=3">
    <link rel="icon" type="image/png" sizes="32x32" href="favicon-32x32.png?v=3">
    <link rel="icon" type="image/png" sizes="16x16" href="favicon-16x16.png?v=3">
    <link rel="stylesheet" type="text/css" href="/assets/css/tokens.css?v=2">
    <link rel="stylesheet" type="text/css" href="/assets/css/earlyAccess.css?v=8">
    <link rel="stylesheet" type="text/css" href="/assets/css/siteHeader.css?v=1">
    <link rel="stylesheet" type="text/css" href="/assets/css/homepageCSS.css?v=8">
    <link rel="preload" as="image" href="/assets/images/heroYoked.webp">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=Cormorant:ital,wght@0,300..700;1,300..700&family=Geist:wght@100..900&family=Hind:wght@300;400;500;600;700&family=La+Belle+Aurore&family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&family=Outfit:wght@100..900&family=Yantramanav:wght@100;300;400;500;700;900&display=swap" rel="stylesheet">
    <script src="https://code.jquery.com/jquery-3.7.1.js" integrity="sha256-eKhayi8LEQwp4NKxN+CfCh+3qOVUtJn3QNZ0TciWLP4=" crossorigin="anonymous"></script>
    <script src="/assets/js/cartUtils.js?v=6"></script>
    <script src="/assets/js/earlyAccessSubmit.js?v=4"></script>
  
</head>
<body>
    <?php include __DIR__ . '/../includes/site-header.php'; ?>

    <main>
        <section class="hero" id="hero">
            <img class="heroImg" src="/assets/images/heroYoked.webp" width="1924" height="1081" alt="Back and front view of two people wearing the yoked denim">

            <div class="heroContent">
                <h1 class="heroTitle"><span class="heroName">yoked</span> OUT NOW</h1>
                <img class="heroLogo" src="/assets/images/logoRed.webp" width="800" height="580" alt="">
                <a class="heroShop" href="/pages/shop.php">shop here</a>
            </div>
        </section>

        <!-- Blank product cards: swap for real products when they're ready -->
        <section class="products" id="products">
            <h2 class="saleTag">SALE?</h2>
            <ul class="productGrid">
                <?php for ($i = 0; $i < 4; $i++): ?>
                <li class="productCard" aria-hidden="true">
                    <div class="productImg"></div>
                    <div class="productLine"></div>
                    <div class="productLine short"></div>
                </li>
                <?php endfor; ?>
            </ul>
        </section>
    </main>

    <button type="button" id="earlyAccessToggle">EARLY ACCESS</button>

    <?php include __DIR__ . '/../includes/early-access.php'; ?>
    <script src="/assets/js/homepage.js?v=4"></script>
</body>
</html>
