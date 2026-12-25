document.getElementById("earlyAccessToggle").addEventListener("click", function () {
    document.querySelector(".earlyAccess").style.display = "flex";
});

document.addEventListener("click", function (event) {
    const earlyAccessForm = document.querySelector(".earlyAccessForm");
    const earlyAccessToggle = document.getElementById("earlyAccessToggle");
    const closeButton = document.getElementById("close");

    if (!earlyAccessForm.contains(event.target) && event.target !== earlyAccessToggle || event.target === closeButton) {
        document.querySelector(".earlyAccess").style.display = "none";
    }
});

// Header is see-through over the hero photo, then turns cream once the photo has scrolled away
const siteHeader = document.getElementById("siteHeader");
const hero = document.getElementById("hero");

function updateHeader() {
    siteHeader.classList.toggle("overHero", hero.getBoundingClientRect().bottom > siteHeader.offsetHeight);
}

window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", updateHeader);
updateHeader();
