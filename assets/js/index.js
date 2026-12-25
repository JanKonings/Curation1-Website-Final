const intro = document.getElementById('shopIntro');
const introImage = document.getElementById('shopIntroImage');
const shopButton = document.getElementById('shopIntroButton');
const stillSource = introImage.src;
let playing = false;
let playbackURL;
let redirectTimer;

// APNG's acTL stores the play count; update its CRC after changing it.
function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) {
            crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

// Preserve the uploaded APNG on disk. Prepare a single-play copy in memory,
// and calculate the exact duration from the frame-control chunks.
async function prepareAnimation() {
    const response = await fetch(intro.dataset.animation);
    if (!response.ok) throw new Error('Animation could not be loaded');
    const buffer = await response.arrayBuffer();
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    let duration = 0;
    let animated = false;

    for (let offset = 8; offset + 12 <= bytes.length;) {
        const length = view.getUint32(offset);
        const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
        if (offset + length + 12 > bytes.length) throw new Error('Invalid PNG chunk');
        if (type === 'acTL' && length === 8) {
            view.setUint32(offset + 12, 1);
            view.setUint32(offset + 16, crc32(bytes.subarray(offset + 4, offset + 16)));
            animated = true;
        } else if (type === 'fcTL' && length === 26) {
            const numerator = view.getUint16(offset + 28);
            const denominator = view.getUint16(offset + 30) || 100;
            duration += 1000 * numerator / denominator;
        }
        offset += length + 12;
    }
    if (!animated || duration <= 0) throw new Error('No animated PNG frames found');
    return { blob: new Blob([buffer], { type: 'image/png' }), duration };
}

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
// Download in advance, but do not display the animation before the click.
let animationReady = motionPreference.matches ? null : prepareAnimation().catch(() => null);

function goToShop() {
    window.location.assign(shopButton.href);
}

shopButton.addEventListener('click', async (event) => {
    // Preserve regular link behavior for open-in-new-tab and reduced motion.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (playing) {
        event.preventDefault();
        return;
    }
    if (motionPreference.matches) return;
    event.preventDefault();
    playing = true;
    intro.classList.add('is-playing');
    shopButton.setAttribute('aria-busy', 'true');
    animationReady ||= prepareAnimation().catch(() => null);
    const animation = await animationReady;
    if (!animation) {
        goToShop();
        return;
    }

    playbackURL = URL.createObjectURL(animation.blob);
    introImage.addEventListener('load', () => {
        // APNG has no native ended event. Use its actual frame duration,
        // starting only after the new image loads.
        redirectTimer = window.setTimeout(goToShop, Math.ceil(animation.duration));
    }, { once: true });
    introImage.addEventListener('error', goToShop, { once: true });
    introImage.src = playbackURL;
});

// Reset the static button if the visitor returns using the browser's Back button.
window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    window.clearTimeout(redirectTimer);
    if (playbackURL) URL.revokeObjectURL(playbackURL);
    introImage.src = stillSource;
    playing = false;
    intro.classList.remove('is-playing');
    shopButton.removeAttribute('aria-busy');
});
