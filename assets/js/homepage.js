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
