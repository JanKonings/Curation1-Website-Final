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
        cartStatus.classList.add('cartStatus--empty');
        cartStatus.innerHTML = `<button type="button" class="cartNinjaButton" aria-label="Interact with the waiting ninja"><canvas class="cartNinja" width="480" height="360" aria-hidden="true"></canvas></button><h1>nothing in your cart</h1>`;
        animateCartNinja(cartStatus.querySelector('.cartNinja'));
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
                throw new Error(checkoutIssueMessage(payload, items));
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

function checkoutIssueMessage(payload, items) {
    const issue = payload.userErrors?.[0] || payload.warnings?.[0];
    const message = issue?.message || 'One or more products are unavailable.';
    const isSlashOnly = items.length > 0 && items.every(item => item.productKey === 'blue' || item.productKey === 'black');
    const identifiesSlash = /\bslash\s+denim\b/i.test(message);
    const stockIssue = /sold out|out of stock|not enough (?:inventory|stock)|insufficient (?:inventory|stock)/i.test(message)
        || /OUT_OF_STOCK|NOT_ENOUGH_STOCK|INSUFFICIENT_INVENTORY/i.test(issue?.code || '');

    if (stockIssue && (identifiesSlash || isSlashOnly)) {
        return 'Not enough Slash Denim inventory remaining. Please reduce the quantity in your cart and try again.';
    }
    return message;
}

// A little waiting stick-figure ninja, inspired by the entrance animation.
// Decorative only: never changes the cart or checkout state.
function animateCartNinja(canvas) {
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    let frame;
    let trickPlaying = false;
    const stroke = (points, width = 4.5, color = '#161413') => {
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
    };

    function draw(lean = 0, tap = 0) {
        ctx.setTransform(3, 0, 0, 3, 0, 0);
        ctx.clearRect(0, 0, 160, 120);
        // Resting sword: slim sheath, guard, and handle, beside the figure.
        stroke([[102, 101], [139, 104]], 2.8, '#282421');
        stroke([[139, 101], [139, 107]], 1.8, '#51463c');
        stroke([[140, 104], [149, 105]], 3, '#685343');
        // Folded legs and the occasional impatient foot tap.
        stroke([[79, 77], [54, 88], [66, 98], [90, 96]], 5);
        stroke([[80, 77], [105, 89], [93, 98], [72, 96 - tap]], 5);
        // Upper body, resting hands, and round head match the stick-figure style.
        stroke([[80 + lean, 41], [78 + lean * .4, 62], [80, 78]], 5);
        stroke([[78 + lean, 46], [57, 62], [65, 83]], 4);
        stroke([[81 + lean, 46], [101, 63], [94, 83]], 4);
        ctx.beginPath();
        ctx.arc(80 + lean, 30, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#161413';
        ctx.fill();
    }

    function schedule(delay = 450 + Math.random() * 850) {
        if (document.hidden || motion.matches || trickPlaying) return;
        timer = setTimeout(() => {
            const tapping = Math.random() < .55;
            const direction = Math.random() < .5 ? -1 : 1;
            const duration = tapping ? 850 : 1050;
            const start = performance.now();
            function tick(now) {
                const progress = Math.min(1, (now - start) / duration);
                const envelope = Math.sin(Math.PI * progress);
                draw(tapping ? 0 : direction * envelope * 6,
                    tapping ? Math.abs(Math.sin(progress * Math.PI * 3)) * 4 * envelope : 0);
                if (progress < 1) frame = requestAnimationFrame(tick);
                else { draw(); schedule(); }
            }
            frame = requestAnimationFrame(tick);
        }, delay);
    }

    // Pose interpolation for a quick draw, flourish, and return to sitting.
    const seated = [80,30, 80,46, 80,77, 57,62, 65,83, 101,63, 94,83, 54,88, 66,98, 90,96, 105,89, 93,98, 72,96];
    const reach = [91,38, 91,53, 80,77, 68,62, 65,83, 110,75, 145,104, 54,88, 66,98, 90,96, 105,89, 93,98, 72,96];
    const raised = [80,19, 80,34, 80,66, 57,45, 64,62, 102,31, 113,50, 68,85, 66,101, 61,104, 93,85, 97,103, 101,104];
    const sliced = [74,26, 76,41, 86,71, 98,48, 100,61, 57,48, 46,66, 65,85, 62,103, 57,105, 104,83, 112,103, 118,104];
    const poses = [[0,seated,-Math.PI],[.16,reach,-Math.PI],[.36,raised,-1.3],[.47,raised,-1.3],[.59,sliced,-3.75],[.72,sliced,-3.75],[.91,reach,-Math.PI],[1,seated,-Math.PI]];
    const smooth = t => t*t*(3-2*t);
    function trickPose(t) {
        const index = Math.max(0, poses.findIndex(p => p[0] >= t) - 1);
        const a = poses[index], b = poses[index+1];
        const p = smooth(Math.min(1, (t-a[0])/(b[0]-a[0])));
        const coords = a[1].map((v,i)=>v+(b[1][i]-v)*p);
        return { pt: i => [coords[i*2],coords[i*2+1]], angle: a[2]+(b[2]-a[2])*p };
    }
    const bladeLength = 46;
    function bladePoint(t, length) {
        const {pt,angle} = trickPose(t);
        const hand = pt(6);
        return [hand[0] + Math.cos(angle)*length, hand[1] + Math.sin(angle)*length];
    }
    function drawTrick(t) {
        const {pt,angle} = trickPose(t);
        ctx.setTransform(3,0,0,3,0,0); ctx.clearRect(0,0,160,120);
        // One fast, decisive slice with a curved afterimage, like the intro.
        if (t >= .47 && t < .69) {
            const end = Math.min(t,.59);
            const start = Math.max(.47,end-.10);
            const fade = t > .59 ? 1-(t-.59)/.10 : 1;
            ctx.beginPath();
            for (let i=0; i<=12; i++) {
                const [x,y] = bladePoint(start + (end-start)*i/12, bladeLength);
                if (i === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
            }
            for (let i=12; i>=0; i--) {
                const [x,y] = bladePoint(start+(end-start)*i/12, 13+17*(1-i/12));
                ctx.lineTo(x,y);
            }
            ctx.closePath();
            const gradient = ctx.createLinearGradient(85,12,30,85);
            gradient.addColorStop(0,`rgba(55,50,47,${.48*fade})`);
            gradient.addColorStop(1,`rgba(87,78,73,${.12*fade})`);
            ctx.fillStyle=gradient; ctx.fill();
        }
        stroke([pt(2),pt(7),pt(8),pt(9)],5);
        stroke([pt(2),pt(10),pt(11),pt(12)],5);
        stroke([pt(1),pt(2)],5);
        stroke([pt(1),pt(3),pt(4)],4);
        stroke([pt(1),pt(5),pt(6)],4);
        ctx.beginPath(); ctx.arc(...pt(0),10,0,Math.PI*2); ctx.fillStyle='#161413'; ctx.fill();
        if (t < .16 || t > .91) {
            stroke([[102,101],[139,104]],2.8,'#282421');
            stroke([[139,101],[139,107]],1.8,'#51463c');
            stroke([[140,104],[149,105]],3,'#685343');
        } else {
            const hand=pt(6), dx=Math.cos(angle), dy=Math.sin(angle);
            const guard=[hand[0]+dx*6, hand[1]+dy*6];
            stroke([guard,[hand[0]+dx*bladeLength,hand[1]+dy*bladeLength]],2.7,'#514b46');
            stroke([[guard[0]-dy*4,guard[1]+dx*4],[guard[0]+dy*4,guard[1]-dx*4]],2,'#51463c');
            stroke([[hand[0]-dx*5,hand[1]-dy*5],guard],3,'#685343');
        }
    }

    canvas.parentElement.addEventListener('click', () => {
        if (trickPlaying || motion.matches) return;
        clearTimeout(timer); cancelAnimationFrame(frame);
        trickPlaying = true;
        const start = performance.now();
        function tick(now) {
            const progress = Math.min(1,(now-start)/2100);
            if (progress < 1) { drawTrick(progress); frame=requestAnimationFrame(tick); }
            else { trickPlaying=false; draw(); schedule(); }
        }
        frame=requestAnimationFrame(tick);
    });

    function reset() {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        trickPlaying = false;
        draw();
        schedule(500);
    }
    document.addEventListener('visibilitychange', reset);
    motion.addEventListener('change', reset);
    reset();
}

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
