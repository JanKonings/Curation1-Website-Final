// The new products share a gallery and local cart without using legacy Shopify variants.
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
        const remaining = Math.max(0, Math.ceil((dropAt - Date.now()) / 1000));
        if (remaining === 0) {
            releaseButton.textContent = 'ADD TO CART';
            releaseButton.classList.remove('releaseCountdown');
            releaseButton.removeAttribute('aria-label');
            releaseButton.disabled = false;
            clearInterval(timer);
            return;
        }
        const days = Math.floor(remaining / 86400);
        const hours = Math.floor(remaining % 86400 / 3600);
        const minutes = Math.floor(remaining % 3600 / 60);
        const seconds = remaining % 60;
        releaseButton.textContent = [days, hours, minutes, seconds]
            .map(value => String(value).padStart(2, '0')).join(':');
    }
    timer = setInterval(updateReleaseCountdown, 1000);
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
if (productForm && addButton) {
    addButton.addEventListener('click', () => {
        if (addButton.disabled) return;
        const waist = productForm.querySelector('input[name="waist"]:checked');
        const inseam = productForm.querySelector('input[name="inseam"]:checked');
        if (!waist || !inseam) {
            alert('Please select both waist and inseam sizes.');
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
            addButton.textContent = 'ADD TO CART';
        }, 1300);
    });
}
