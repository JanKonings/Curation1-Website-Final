document.addEventListener("DOMContentLoaded", function() {
    updateCartCount();
});

function updateCartCount() {
    const cartItems = readCartItems();
    const totalItems = cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const headerCartCount = document.getElementById("headerCartCount");

    if (headerCartCount) {
        headerCartCount.textContent = totalItems;
        headerCartCount.style.display = totalItems > 0 ? "flex" : "none";
    }
}

function readCartItems() {
    try {
        const items = JSON.parse(localStorage.getItem('cartItems') || '[]');
        return Array.isArray(items) ? items : [];
    } catch {
        return [];
    }
}

function addCatalogCartItem(productKey, mode, waist, inseam) {
    const items = readCartItems();
    const existing = items.find(item => item.productKey === productKey &&
        item.mode === mode && item.waist === waist && item.inseam === inseam);
    if (existing) {
        existing.quantity = Number(existing.quantity) + 1;
    } else {
        items.push({ productKey, mode, waist, inseam, quantity: 1 });
    }
    localStorage.setItem('cartItems', JSON.stringify(items));
    updateCartCount();
}
