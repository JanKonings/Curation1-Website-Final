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
    <link rel="icon" href="/favicon.ico?v=4" type="image/x-icon">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=4">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=4">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=4">
    <link rel="stylesheet" type="text/css" href="/assets/css/tokens.css?v=3">
    <link rel="stylesheet" type="text/css" href="/assets/css/earlyAccess.css?v=18">
    <link rel="stylesheet" type="text/css" href="/assets/css/siteHeader.css?v=10">
    <link rel="stylesheet" type="text/css" href="/assets/css/homepageCSS.css?v=36">
    <link rel="stylesheet" href="/assets/css/studio.css?v=8">
    <link rel="preload" as="image" href="/assets/images/heroSlashStudioAutumnPoseBronze.png?v=1" media="(min-width: 701px), (orientation: landscape)">
    <link rel="preload" as="image" href="/assets/images/heroSlashStudioMobile.png?v=1" media="(max-width: 700px) and (orientation: portrait)">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=La+Belle+Aurore&display=swap" rel="stylesheet">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=Cormorant:ital,wght@0,300..700;1,300..700&family=Geist:wght@100..900&family=Hind:wght@300;400;500;600;700&family=La+Belle+Aurore&family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&family=Outfit:wght@100..900&family=Yantramanav:wght@100;300;400;500;700;900&display=swap" rel="stylesheet">
    <script src="/assets/js/cartUtils.js?v=7"></script>
    <script src="/assets/js/earlyAccessSubmit.js?v=6" defer></script>
  
</head>
<body class="hasEList hasEList--hero studioPage">
    <?php include __DIR__ . '/../includes/site-header.php'; ?>

    <main>
        <section class="hero" id="hero">
            <picture class="heroPicture">
                <source media="(max-width: 700px) and (orientation: portrait)" srcset="/assets/images/heroSlashStudioMobile.png?v=1" width="874" height="941">
                <img class="heroImg" src="/assets/images/heroSlashStudioAutumnPoseBronze.png?v=1" width="1671" height="941" alt="Slash denim on a cream studio backdrop">
            </picture>

            <div class="heroContent">
                <h1 class="heroTitle"><span class="heroName">slash</span> <span id="dropStatus" data-drop-at="<?= $slashDisplayDropTimestamp * 1000 ?>" aria-live="polite"><?= $slashReleased ? 'OUT NOW' : 'COMING SOON' ?></span></h1>
                <div class="heroLogo" id="heroBlinkLogo">
                    <img class="heroLogoBase" src="/assets/images/logoRed.webp" width="800" height="580" alt="curation1">
                    <img class="heroLogoEye" src="/assets/images/logoRed.webp" width="800" height="580" alt="" aria-hidden="true">
                </div>
                <a class="heroShop" href="/pages/collection.php">shop here</a>
            </div>
        </section>

    </main>

    <?php include __DIR__ . '/../includes/e-list-button.php'; ?>

    <?php include __DIR__ . '/../includes/early-access.php'; ?>
    <script src="/assets/js/homepage.js?v=13"></script>
</body>
</html>
