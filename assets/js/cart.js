document.addEventListener("DOMContentLoaded", function () {
    updateCartCount();

    const cartItems = readCartItems();
    const catalog = JSON.parse(document.getElementById("cartCatalog").textContent);
    const checkoutButton = document.getElementById("checkout");
    const escape = value => String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
    const cartStatus = document.querySelector('.cartStatus');
    const shopItemsContainer = document.querySelector('.shopItems');
    const checkoutBox = document.querySelector('.finalize');
    const subtotalDiv = document.querySelector('.subtotal'); 

    if (cartItems.length === 0) {
        cartStatus.innerHTML = `<h1>nothing in your cart</h1>`;
        return;
    } else {
        const header = document.getElementById('cartHeader');
        const hr = document.createElement('hr');
        hr.style.border = '1px solid #000000ff';
        hr.style.margin = '10px 0';
        header.insertAdjacentElement('afterend', hr);

        checkoutBox.style.display = 'flex';
    }

    let cartHTML = '';
    let totalItems = 0;
    let totalPrice = 0;
    
    cartItems.forEach((item, index) => {
        const product = item.productKey && Object.hasOwn(catalog, item.productKey) ? catalog[item.productKey] : {
            title: 'YOKED MIDNIGHT DENIM', image: '/assets/images/cartPants.png', price: 200
        };
        const subtotal = product.price * Number(item.quantity);
        totalItems += Number(item.quantity);
        totalPrice += subtotal;

        const titleStyle = item.productKey === 'blue' || item.productKey === 'black' ? ' cartItem--slash' : '';
        cartHTML += `
            <div class="cartItem${titleStyle}" id="cartItem${index}">
                <div class="wrapper">
                    <img src="${escape(product.image)}" class="cartItemImg" alt="${escape(product.title)}">
                    <div class="cartItemInfo">
                        <h1>${escape(product.title)}</h1>
                        <h3 class="modeTag">(${item.mode === "preorder" ? "PREORDER" : "PREMADE"})</h3>
                        <h2>waist: ${escape(item.waist)}</h2>
                        <h2>inseam: ${escape(item.inseam)}</h2>
                        <h2>$${subtotal.toFixed(2)}</h2>
                    </div>
                </div>
                <div class="edits">
                    <h1>
                        <button class="qtyBtn" data-index="${index}" data-action="decrease">−</button>
                        ${escape(item.quantity)}
                        <button class="qtyBtn" data-index="${index}" data-action="increase">+</button>
                    </h1>
                    <h3 id="killID${index}">REMOVE</h3>
                </div>
            </div>
        `;
    });

    shopItemsContainer.innerHTML = cartHTML;
    subtotalDiv.innerHTML = `<h2>Subtotal: $${totalPrice.toFixed(2)}</h2>`;

    // quantity buttons
    document.querySelectorAll('.qtyBtn').forEach(btn => {
        btn.addEventListener('click', function () {
            const index = parseInt(this.getAttribute('data-index'));
            const action = this.getAttribute('data-action');

            if (action === 'increase') {
                cartItems[index].quantity = Number(cartItems[index].quantity) + 1;
            } else if (action === 'decrease' && cartItems[index].quantity > 1) {
                cartItems[index].quantity -= 1;
            }

            localStorage.setItem('cartItems', JSON.stringify(cartItems));
            location.reload(); 
        });
    });

    // remove buttons
    cartItems.forEach((item, index) => {
        const killEl = document.getElementById(`killID${index}`);
        if (killEl) {
            killEl.addEventListener('click', () => {
                cartItems.splice(index, 1);
                localStorage.setItem('cartItems', JSON.stringify(cartItems));
                location.reload();
            });
        }
    });

    // Ask our server to validate sizes, the release date, and Shopify variant
    // mappings. Shopify itself enforces the shared Slash inventory at checkout.
    checkoutButton.addEventListener('click', async function () {
        const items = readCartItems();
        if (!items.length || this.disabled) return;

        this.disabled = true;
        this.textContent = 'Redirecting...';
        try {
            const preparation = await fetch('/api/checkout-lines.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items }),
            });
            const prepared = await preparation.json();
            if (!preparation.ok || !Array.isArray(prepared.lines) || !prepared.lines.length) {
                throw new Error(prepared.error || 'Unable to prepare your cart.');
            }

            const accessToken = "152c935098af7d620d360cc0eebcec78"; // Existing public Storefront token, not an Admin token.
            const shopifyDomain = "y8hkdv-yg.myshopify.com";
            const response = await fetch(`https://${shopifyDomain}/api/2026-10/graphql.json`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT.accessToken,
                },
                body: JSON.stringify({
                    query: `
                        mutation cartCreate($input: CartInput!) {
                            cartCreate(input: $input) {
                                cart {
                                    checkoutUrl
                                    lines(first: 250) {
                                        nodes {
                                            quantity
                                            attributes { key value }
                                            merchandise { ... on ProductVariant { id } }
                                        }
                                    }
                                }
                                userErrors { message }
                                warnings { code message }
                            }
                        }
                    `,
                    variables: { input: { lines: prepared.lines } },
                }),
            });
            const result = await response.json();
            if (!response.ok || result.errors?.length) {
                console.error('Shopify cart request failed:', response.status, result.errors);
                throw new Error('Unable to reach Shopify checkout. Please try again.');
            }
            const payload = result.data?.cartCreate;
            const cart = payload?.cart;
            if (payload?.userErrors?.length || payload?.warnings?.length) {
                throw new Error(payload.userErrors?.[0]?.message
                    || payload.warnings?.[0]?.message
                    || 'One or more products are unavailable.');
            }

            // Never redirect to a cart with missing, merged-away, or reduced
            // selections. Shopify can adjust quantities near sold-out inventory.
            if (!cart?.checkoutUrl || !checkoutLinesMatch(prepared.lines, cart.lines?.nodes)) {
                throw new Error('Shopify could not provide every requested item. Please check your cart quantities and try again.');
            }
            const checkoutUrl = new URL(cart.checkoutUrl);
            if (checkoutUrl.protocol !== 'https:') {
                throw new Error('Invalid checkout link.');
            }

            // Keep the cart on any failure; only clear it once a verified
            // Shopify checkout is ready, consistent with the previous flow.
            localStorage.removeItem('cartItems');
            window.location.href = checkoutUrl.href;
        } catch (error) {
            alert(error.message || 'Checkout is temporarily unavailable. Please try again.');
            this.disabled = false;
            this.textContent = 'CHECKOUT';
        }
    });
});

// Compare selections by variant ID and attributes, not merely total quantity.
// Indigo and black share a variant, but remain distinct through Color.
function checkoutLinesMatch(requested, returned) {
    if (!Array.isArray(returned)) return false;
    const tally = (lines, fromShopify) => {
        const totals = new Map();
        for (const line of lines) {
            const id = fromShopify ? line.merchandise?.id : line.merchandiseId;
            const attributes = (line.attributes || []).map(({ key, value }) => [key, value])
                .sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
            const key = JSON.stringify([id, attributes]);
            totals.set(key, (totals.get(key) || 0) + Number(line.quantity));
        }
        return totals;
    };
    const expected = tally(requested, false);
    const actual = tally(returned, true);
    return actual.size === expected.size && [...expected].every(([key, quantity]) => actual.get(key) === quantity);
}
