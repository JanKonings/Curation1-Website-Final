const intro = document.getElementById('shopIntro');
const introImage = document.getElementById('shopIntroImage');
const shopButton = document.getElementById('shopIntroButton');
const stillSource = introImage.src;
const animationDuration = Number(intro.dataset.durationMs);
let playing = false;
let redirectTimer;
let loadingTimer;
let playbackCount = 0;
let removeImageListeners = () => {};

function clearPlayback() {
    window.clearTimeout(redirectTimer);
    window.clearTimeout(loadingTimer);
    removeImageListeners();
}

function goToHomepage() {
    clearPlayback();
    window.location.assign(shopButton.href);
}

function playAnimation(retry = false) {
    clearPlayback();
    const url = new URL(intro.dataset.animation, document.baseURI);
    // Replay a fresh image after an error or a back/forward-cache restoration.
    if (retry || playbackCount > 1) url.searchParams.set('play', String(Date.now()));

    function onLoad() {
        clearPlayback();
        // This APNG plays once. Start the countdown only after the image loads.
        redirectTimer = window.setTimeout(goToHomepage, animationDuration);
    }
    function onError() {
        clearPlayback();
        if (!retry) playAnimation(true);
        else goToHomepage();
    }
    removeImageListeners = () => {
        introImage.removeEventListener('load', onLoad);
        introImage.removeEventListener('error', onError);
    };
    introImage.addEventListener('load', onLoad);
    introImage.addEventListener('error', onError);
    // Never trap visitors on the entrance if their connection stalls.
    loadingTimer = window.setTimeout(onError, 10000);
    introImage.src = url.href;
}

shopButton.addEventListener('click', (event) => {
    // Preserve regular link behavior for open-in-new-tab.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (playing) return;
    // The animation is explicitly requested with Enter, including when
    // the visitor's OS is configured for reduced motion.
    playing = true;
    playbackCount++;
    intro.classList.add('is-playing');
    shopButton.setAttribute('aria-busy', 'true');
    playAnimation();
});

// Reset the static button if the visitor returns using the browser's Back button.
window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    clearPlayback();
    introImage.src = stillSource;
    playing = false;
    intro.classList.remove('is-playing');
    shopButton.removeAttribute('aria-busy');
});
