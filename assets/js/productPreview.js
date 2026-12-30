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

// Open the matching chart without changing the current gallery slide or size selection.
const sizeChartDialog = document.getElementById('sizeChartDialog');
const sizeChartTrigger = document.getElementById('openSizeChart');
if (sizeChartDialog && sizeChartTrigger) {
    const chartImage = sizeChartDialog.querySelector('.sizeChartImage');
    const chartNinja = createSizeChartNinja(sizeChartDialog.querySelector('.sizeChartNinja'));
    chartImage.addEventListener('load', () => { if (sizeChartDialog.open) chartNinja.play(); });
    sizeChartTrigger.addEventListener('click', () => {
        if (!chartImage.hasAttribute('src')) chartImage.src = chartImage.dataset.src;
        sizeChartDialog.showModal();
        sizeChartDialog.scrollTop = 0;
        if (chartImage.complete && chartImage.naturalWidth) chartNinja.play();
    });
    document.getElementById('closeSizeChart').addEventListener('click', () => sizeChartDialog.close());
    sizeChartDialog.addEventListener('click', (event) => {
        if (event.target === sizeChartDialog) sizeChartDialog.close();
    });
    sizeChartDialog.addEventListener('close', () => {
        chartNinja.stop();
        sizeChartTrigger.focus({ preventScroll: true });
    });
}

// A tiny measuring-tape gag in the blank space beside the denim illustration.
function createSizeChartNinja(canvas) {
    const ctx = canvas?.getContext('2d');
    if (!ctx) return { play() {}, stop() {} };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    const line = (points, width = 2, color = '#000') => {
        ctx.beginPath();
        points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
    };
    function clear() {
        ctx.setTransform(3,0,0,3,0,0);
        ctx.clearRect(0,0,160,100);
    }
    // Joint rotations preserve the exact length of every limb throughout a step.
    const limbPoint = ([x,y], length, angle) => [x+Math.sin(angle)*length, y+Math.cos(angle)*length];
    const mix = (a,b,t) => a+(b-a)*t;
    function draw({ extension=0, pocket=0, slouch=0, walk=0, opacity=1, x=35, walking=false, walkBlend=0 } = {}) {
        clear();
        ctx.save();
        ctx.globalAlpha=opacity;
        ctx.translate(x, 0);
        const bob = walking ? Math.abs(Math.sin(walk))*1.3*walkBlend : 0;
        const hipY = 61-bob;
        const shoulders = [slouch*8, 38+slouch*7-bob];
        const head = [slouch*13, 25+slouch*11-bob];
        const handX = 13 + extension*13, handY = 60 - extension*43;
        // The tape comes out of his pocket and stretches down toward his boots.
        if (extension > .03) {
            const bottom = handY + 70*extension;
            line([[handX,handY],[handX,bottom]],3.4,'#b99150');
            for (let y=handY+4; y<bottom; y+=5) line([[handX-1.5,y],[handX+.8,y]],.8,'#3c2d1e');
            line([[handX-2,bottom],[handX+2,bottom]],1.8,'#65543e');
        }
        line([shoulders,[0,hipY]],4);
        for (const side of [-1,1]) {
            const phase = walk + (side === 1 ? Math.PI : 0);
            const swing = Math.sin(phase);
            const upper = mix(side*.494, swing*.37, walkBlend);
            const lower = mix(side*.278, swing*.37-Math.max(0,Math.cos(phase))*.48, walkBlend);
            const hip = [0,hipY];
            const knee = limbPoint(hip, Math.hypot(7,13), upper);
            const ankle = limbPoint(knee, Math.hypot(4,14), lower);
            line([hip,knee,ankle],3.5);
        }
        if (walking || slouch > 0) {
            for (const side of [-1,1]) {
                const swing = Math.sin(walk + (side === -1 ? Math.PI : 0))*walkBlend;
                const upper = side*.22 + swing*.28;
                const elbow = limbPoint(shoulders,12,upper);
                const wrist = limbPoint(elbow,14,upper+.08);
                line([shoulders,elbow,wrist],3.2);
            }
        } else {
            line([shoulders,[-12,49],[-9,64]],3.2);
            line([shoulders,[12+extension*7,48-extension*12],[handX,handY]],3.2);
        }
        ctx.beginPath(); ctx.arc(...head,7.5,0,Math.PI*2); ctx.fillStyle='#000'; ctx.fill();
        if (pocket > 0) {
            ctx.globalAlpha=opacity*pocket;
            ctx.fillStyle='#9b733d'; ctx.fillRect(handX-2.7,handY-2.7,5.4,5.4);
        }
        ctx.restore();
    }
    function stop() { cancelAnimationFrame(frame); clear(); }
    function play() {
        stop();
        if (motion.matches || document.hidden) return;
        const started = performance.now();
        const smooth = t => t*t*(3-2*t);
        function tick(now) {
            const t = Math.min(1,(now-started)/7200);
            let extension=0, pocket=0, slouch=0, walk=0, x=35, opacity=1, walking=false, walkBlend=0;
            if (t < .13) pocket=smooth(t/.13);
            else if (t < .31) { pocket=1; extension=smooth((t-.13)/.18); }
            else if (t < .47) { pocket=1; extension=1; }
            else if (t < .59) { pocket=1; extension=1-smooth((t-.47)/.12); }
            else if (t < .73) { pocket=1-smooth((t-.59)/.06 > 1 ? 1 : (t-.59)/.06); slouch=smooth((t-.59)/.14); }
            else {
                const p=(t-.73)/.27;
                walking=true; slouch=1; walk=p*Math.PI*4;
                walkBlend=smooth(Math.min(1,p*6));
                x=35+65*p;
                opacity=1-smooth(Math.max(0,(p-.22)/.78));
            }
            draw({extension,pocket,slouch,walk,x,opacity,walking,walkBlend});
            if (t < 1) frame=requestAnimationFrame(tick); else clear();
        }
        frame=requestAnimationFrame(tick);
    }
    motion.addEventListener('change', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    clear();
    return {play,stop};
}

// The same DD:HH:MM:SS format as the previous release's countdown.
const releaseButton = document.querySelector('#addToCart[data-drop-at]');
if (releaseButton) {
    // The server emits this attribute only for the loopback-only preview.
    const previewDuration = Number(releaseButton.dataset.previewCountdownMs) || 0;
    let dropAt = previewDuration ? Date.now() + previewDuration : Number(releaseButton.dataset.dropAt);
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
    // A browser back/forward-cache restoration is also a fresh preview visit.
    if (previewDuration) window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        releaseButton.classList.remove('sold-out');
        releaseButton.classList.add('releaseCountdown');
        releaseButton.disabled = true;
        releaseButton.setAttribute('aria-label', 'Countdown to release');
        dropAt = Date.now() + previewDuration;
        updateReleaseCountdown();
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

function selectedStockVariant(waist, inseam) {
    // A Slash bundle covers every size; Midnight variants are size-specific.
    return stockVariants?.all ?? stockVariants?.[`${waist}-${inseam}`];
}

function updateStockButton() {
    if (!stockVariants || !addButton || addButton.classList.contains('releaseCountdown')) return;
    const waist = productForm.querySelector('input[name="waist"]:checked')?.value;
    const inseam = productForm.querySelector('input[name="inseam"]:checked')?.value;
    const variant = selectedStockVariant(waist, inseam);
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
        console.warn('Unable to check product availability:', error);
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
        if (stockVariants && !stockAvailability[selectedStockVariant(waist.value, inseam.value)]) {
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
