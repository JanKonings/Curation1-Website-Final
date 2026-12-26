// The products share a gallery and local cart.
const gallery = document.querySelector('.imageContainer[data-images]');
if (gallery) {
    const images = JSON.parse(gallery.dataset.images);
    const photo = document.getElementById('shopImg');
    const count = document.querySelector('.galleryCount');
    let current = 0;
    let touchStart;
    const change = (direction) => {
        current = (current + direction + images.length) % images.length;
        photo.src = images[current];
        count.textContent = `${current + 1} / ${images.length}`;
    };
    gallery.querySelector('.prevButton').addEventListener('click', () => change(-1));
    gallery.querySelector('.nextButton').addEventListener('click', () => change(1));
    gallery.addEventListener('touchstart', (event) => {
        touchStart = event.changedTouches[0].clientX;
    }, { passive: true });
    gallery.addEventListener('touchend', (event) => {
        if (touchStart === undefined) return;
        const delta = event.changedTouches[0].clientX - touchStart;
        if (Math.abs(delta) > 50) change(delta < 0 ? 1 : -1);
        touchStart = undefined;
    }, { passive: true });
}

// The same DD:HH:MM:SS format as the previous release's countdown.
const releaseButton = document.querySelector('#addToCart[data-drop-at]');
if (releaseButton) {
    const dropAt = Number(releaseButton.dataset.dropAt);
    let timer;
    function updateReleaseCountdown() {
        clearTimeout(timer);
        if (!releaseButton.classList.contains('releaseCountdown')) return;
        const remainingMs = dropAt - Date.now();
        if (remainingMs <= 0) {
            releaseButton.textContent = 'ADD TO CART';
            releaseButton.classList.remove('releaseCountdown');
            releaseButton.removeAttribute('aria-label');
            releaseButton.disabled = false;
            releaseButton.dispatchEvent(new Event('release-open'));
            return;
        }
        const remaining = Math.ceil(remainingMs / 1000);
        const days = Math.floor(remaining / 86400);
        const hours = Math.floor(remaining % 86400 / 3600);
        const minutes = Math.floor(remaining % 3600 / 60);
        const seconds = remaining % 60;
        releaseButton.textContent = [days, hours, minutes, seconds]
            .map(value => String(value).padStart(2, '0')).join(':');
        // Align the final tick with the release deadline, rather than waiting
        // for a repeating interval that might be up to one second late.
        timer = setTimeout(updateReleaseCountdown, remainingMs % 1000 || 1000);
    }
    updateReleaseCountdown();
    document.addEventListener('visibilitychange', () => {
        if (releaseButton.classList.contains('releaseCountdown')) updateReleaseCountdown();
    });
}


// Recreate the original letter-by-letter diagonal cart confirmation.
const itemAdded = document.querySelector('.itemAdded');
const cartSound = document.getElementById('straw');
// Match the original site: play the sound on desktop only.
const cartSoundEnabled = !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    && !window.matchMedia('(hover: none) and (pointer: coarse)').matches;
function playCartSound() {
    if (!cartSound || !cartSoundEnabled) return;
    cartSound.currentTime = 0;
    const playback = cartSound.play();
    if (playback) playback.catch(() => {});
}
let cartAnimationTimers = [];
function playCartConfirmation() {
    if (!itemAdded) return;
    cartAnimationTimers.forEach(clearTimeout);
    cartAnimationTimers = [];
    const letters = Array.from(itemAdded.querySelectorAll('.diagonal-text span'));
    letters.forEach(letter => { letter.style.opacity = '0'; });
    itemAdded.classList.add('visible');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        letters.forEach(letter => { letter.style.opacity = '1'; });
        playCartSound();
        cartAnimationTimers.push(setTimeout(() => itemAdded.classList.remove('visible'), 1300));
        return;
    }
    letters.forEach((letter, i) => {
        const reveal = () => {
            letter.style.opacity = '1';
            playCartSound();
        };
        // Start audio in the actual add-to-cart click to satisfy autoplay policies.
        if (i === 0) reveal();
        else cartAnimationTimers.push(setTimeout(reveal, i * 50));
        cartAnimationTimers.push(setTimeout(() => {
            letter.style.opacity = '0';
            playCartSound();
        }, 1400 + (letters.length - i) * 50));
    });
    cartAnimationTimers.push(setTimeout(() => itemAdded.classList.remove('visible'), 2050 + 100));
}

const productForm = document.getElementById('shopForm');
const addButton = document.getElementById('addToCart');
let addedFeedbackTimer;
const stockVariants = productForm?.dataset.stockVariants
    ? JSON.parse(productForm.dataset.stockVariants) : null;
let stockState = 'loading';
let stockAvailability = null;
let stockRequestPending = false;

function updateStockButton() {
    if (!stockVariants || !addButton || addButton.classList.contains('releaseCountdown')) return;
    const waist = productForm.querySelector('input[name="waist"]:checked')?.value;
    const inseam = productForm.querySelector('input[name="inseam"]:checked')?.value;
    const variant = stockVariants[`${waist}-${inseam}`];
    let text = 'ADD TO CART';
    let disabled = false;
    let soldOut = false;
    if (stockState === 'loading') {
        text = 'CHECKING STOCK...';
        disabled = true;
    } else if (stockState === 'error') {
        text = 'RETRY STOCK CHECK';
    } else if (!Object.values(stockAvailability).some(Boolean)) {
        text = 'SOLD OUT';
        disabled = soldOut = true;
    } else if (waist && inseam && !stockAvailability[variant]) {
        text = 'SIZE SOLD OUT';
        disabled = soldOut = true;
    }
    addButton.textContent = text;
    addButton.disabled = disabled;
    addButton.classList.toggle('sold-out', soldOut);
}

async function refreshStock() {
    if (!stockVariants || stockRequestPending) return;
    stockRequestPending = true;
    // Keep the previous confirmed state visible during a background refresh.
    if (stockState !== 'ready') {
        stockState = 'loading';
        updateStockButton();
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
        const ids = Object.values(stockVariants);
        const response = await fetch(SHOPIFY_STOREFRONT.url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT.accessToken,
            },
            cache: 'no-store',
            signal: controller.signal,
            body: JSON.stringify({
                query: 'query ($ids: [ID!]!) { nodes(ids: $ids) { ... on ProductVariant { id availableForSale } } }',
                variables: { ids },
            }),
        });
        const result = await response.json();
        const nodes = result.data?.nodes;
        if (!response.ok || result.errors?.length || !Array.isArray(nodes)) throw new Error('Stock query failed');
        const availability = Object.fromEntries(nodes.filter(node => node && typeof node.availableForSale === 'boolean')
            .map(node => [node.id, node.availableForSale]));
        if (!ids.every(id => Object.hasOwn(availability, id))) throw new Error('Incomplete stock data');
        stockAvailability = availability;
        stockState = 'ready';
    } catch (error) {
        console.warn('Unable to check Overstock availability:', error);
        stockState = 'error';
    } finally {
        clearTimeout(timeout);
        stockRequestPending = false;
        clearTimeout(addedFeedbackTimer);
        updateStockButton();
    }
}

if (productForm && addButton) {
    if (stockVariants) {
        productForm.addEventListener('change', () => {
            clearTimeout(addedFeedbackTimer);
            updateStockButton();
        });
        addButton.addEventListener('release-open', () => {
            updateStockButton();
            refreshStock();
        });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) refreshStock();
        });
        setInterval(() => { if (!document.hidden) refreshStock(); }, 60000);
        refreshStock();
    }
    addButton.addEventListener('click', () => {
        if (addButton.disabled) return;
        if (stockVariants && stockState !== 'ready') {
            refreshStock();
            return;
        }
        const waist = productForm.querySelector('input[name="waist"]:checked');
        const inseam = productForm.querySelector('input[name="inseam"]:checked');
        if (!waist || !inseam) {
            alert('Please select both waist and inseam sizes.');
            return;
        }
        if (stockVariants && !stockAvailability[stockVariants[`${waist.value}-${inseam.value}`]]) {
            updateStockButton();
            return;
        }
        try {
            addCatalogCartItem(productForm.dataset.productKey, productForm.dataset.mode, waist.value, inseam.value);
        } catch {
            alert('Unable to add this item to your cart. Please try again.');
            return;
        }
        playCartConfirmation();
        addButton.textContent = 'ADDED TO CART';
        clearTimeout(addedFeedbackTimer);
        addedFeedbackTimer = setTimeout(() => {
            if (stockVariants) updateStockButton();
            else addButton.textContent = 'ADD TO CART';
        }, 1300);
    });
}
