<?php
include __DIR__ . '/../includes/session.php';
require __DIR__ . '/../includes/catalog.php';
$headerOverHero = true;
?>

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
    <link rel="stylesheet" type="text/css" href="/assets/css/earlyAccess.css?v=14">
    <link rel="stylesheet" type="text/css" href="/assets/css/siteHeader.css?v=3">
    <link rel="stylesheet" type="text/css" href="/assets/css/homepageCSS.css?v=12">
    <link rel="preload" as="image" href="/assets/images/heroYoked.webp">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=Cormorant:ital,wght@0,300..700;1,300..700&family=Geist:wght@100..900&family=Hind:wght@300;400;500;600;700&family=La+Belle+Aurore&family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&family=Outfit:wght@100..900&family=Yantramanav:wght@100;300;400;500;700;900&display=swap" rel="stylesheet">
    <script src="/assets/js/cartUtils.js?v=6"></script>
    <script src="/assets/js/earlyAccessSubmit.js?v=5" defer></script>
  
</head>
<body class="hasEList hasEList--hero">
    <?php include __DIR__ . '/../includes/site-header.php'; ?>

    <main>
        <section class="hero" id="hero">
            <img class="heroImg" src="/assets/images/heroYoked.webp" width="1924" height="1081" alt="Back and front view of two people wearing the yoked denim">

            <div class="heroContent">
                <h1 class="heroTitle"><span class="heroName">slash</span> <span id="dropStatus" data-drop-at="<?= $slashDisplayDropTimestamp * 1000 ?>"><?= $slashReleased ? 'OUT NOW' : 'COMING SOON' ?></span></h1>
                <!-- The original circular wordmark, adapted to the redesigned red logo. -->
                <svg class="heroLogo" viewBox="0 0 320 340" role="img" aria-label="curation1 — for the perceivers">
                    <defs>
                        <path id="heroUpperCurve" d="M 28,115 Q 160,9 292,115" />
                        <path id="heroLowerCurve" d="M 12,277 Q 160,361 308,277" />
                    </defs>
                    <image href="/assets/images/logoRed.webp" x="24" y="78" width="272" height="197.2" />
                    <text class="heroLogoText heroLogoName"><textPath href="#heroUpperCurve" startOffset="50%">curation1</textPath></text>
                    <text class="heroLogoText heroLogoTagline"><textPath href="#heroLowerCurve" startOffset="50%">for the perceivers</textPath></text>
                </svg>
                <a class="heroShop" href="/pages/collection.php">shop here</a>
            </div>
        </section>

    </main>

    <?php include __DIR__ . '/../includes/e-list-button.php'; ?>

    <?php include __DIR__ . '/../includes/early-access.php'; ?>
    <script src="/assets/js/homepage.js?v=6"></script>
</body>
</html>
