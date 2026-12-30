// Header is see-through over the hero photo, then turns cream once the photo has scrolled away
const siteHeader = document.getElementById("siteHeader");
const hero = document.getElementById("hero");

function updateHeader() {
    siteHeader.classList.toggle("overHero", hero.getBoundingClientRect().bottom > siteHeader.offsetHeight);
}

window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", updateHeader);
updateHeader();

// Update an already-open homepage when the drop goes live.
const dropStatus = document.getElementById('dropStatus');
let dropTimer;
function updateDropStatus() {
    window.clearTimeout(dropTimer);
    const remaining = Number(dropStatus.dataset.dropAt) - Date.now();
    dropStatus.textContent = remaining <= 0 ? 'OUT NOW' : 'COMING SOON';
    if (remaining > 0) dropTimer = window.setTimeout(updateDropStatus, Math.min(remaining, 2147483647));
}
if (dropStatus) {
    updateDropStatus();
    document.addEventListener('visibilitychange', updateDropStatus);
}

// Subtle randomized blinks on the central logo only.
const blinkLogo = document.getElementById('heroBlinkLogo');
if (blinkLogo && CSS.supports('clip-path', 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%)')) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let blinkTimer;
    let resetTimer;
    let openingBlinkPending = true;

    function playBlink(blinksRemaining) {
        if (document.hidden || reducedMotion.matches) return;
        blinkLogo.classList.add('is-blinking');
        resetTimer = setTimeout(() => {
            blinkLogo.classList.remove('is-blinking');
            if (blinksRemaining > 1) {
                // Briefly reopen the eye before the second blink.
                blinkTimer = setTimeout(() => playBlink(blinksRemaining - 1), 140);
            } else {
                scheduleBlink();
            }
        }, 220);
    }

    function scheduleBlink() {
        clearTimeout(blinkTimer);
        if (document.hidden || reducedMotion.matches) return;
        blinkTimer = setTimeout(() => {
            const doubleBlink = openingBlinkPending || Math.random() < 0.30;
            openingBlinkPending = false;
            playBlink(doubleBlink ? 2 : 1);
        }, openingBlinkPending ? 350 : 1000 + Math.random() * 2000);
    }

    function resetBlink() {
        clearTimeout(blinkTimer);
        clearTimeout(resetTimer);
        blinkLogo.classList.remove('is-blinking');
        scheduleBlink();
    }

    document.addEventListener('visibilitychange', resetBlink);
    reducedMotion.addEventListener('change', resetBlink);
    // Also replay the opening double blink when the page is restored from Back.
    window.addEventListener('pageshow', () => {
        openingBlinkPending = true;
        resetBlink();
    });
}
