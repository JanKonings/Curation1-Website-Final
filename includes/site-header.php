<!-- Redesigned header. Add class "overHero" when it sits on top of a photo. -->
<header class="siteHeader overHero" id="siteHeader">
    <a class="siteLogo" href="/pages/homepage.php"><img src="/assets/images/logoRed.webp" width="800" height="580" alt="curation1 home"></a>

    <nav class="siteNav" aria-label="Main">
        <a href="/pages/homepage.php#products">tops</a>
        <a href="/pages/shop.php">denim</a>
        <a href="/pages/homepage.php#products">accessories</a>
        <a href="/pages/about.php">about us</a>
    </nav>

    <div class="siteActions">
        <!-- TODO: open search once the search page exists -->
        <button type="button" class="siteSearch" aria-label="Search (coming soon)" aria-disabled="true">
            <svg viewBox="3 3 17.49 17.49" width="32" height="32" aria-hidden="true"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        </button>
        <a class="siteCart" href="/pages/cart.php" aria-label="Cart">
            <img src="/assets/images/cartRedSmall.png" width="160" height="146" alt="">
            <span id="headerCartCount">0</span>
        </a>
    </div>
</header>
