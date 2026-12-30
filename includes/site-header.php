<!-- Redesigned header. Add class "overHero" when it sits on top of a photo. -->
<header class="siteHeader<?= !empty($headerOverHero) ? ' overHero' : '' ?>" id="siteHeader">
    <a class="siteLogo" href="/pages/homepage.php"><img src="/assets/images/logoRed.webp" width="800" height="580" alt="curation1 home"></a>

    <nav class="siteNav" aria-label="Main">
        <a href="/pages/collection.php">shop</a>
        <a href="/pages/about.php">about us</a>
    </nav>

    <div class="siteActions">
        <a class="siteCart" href="/pages/cart.php" aria-label="Cart">
            <img src="/assets/images/cartRedSmall.png" width="160" height="146" alt="">
            <span id="headerCartCount">0</span>
        </a>
    </div>
    <canvas class="navNinja" width="144" height="102" aria-hidden="true"></canvas>
</header>
<script src="/assets/js/ninjaPeek.js?v=2" defer></script>
