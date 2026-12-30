<?php
// Independently priced Shopify bundles, each configured to consume one unit
// from the original Slash preorder inventory pool in Shopify.
const SLASH_PREORDER_VARIANTS = [
    'blue' => 'gid://shopify/ProductVariant/69121350041833',
    'black' => 'gid://shopify/ProductVariant/69121358430441',
];

// Original Yoke Midnight premade variant IDs, confirmed against Shopify's product JSON.
// Unmapped sizes (including waist 36) must not be submitted.
const OVERSTOCK_VARIANTS = [
    '28-30' => 'gid://shopify/ProductVariant/49386435870953',
    '28-32' => 'gid://shopify/ProductVariant/49386435903721',
    '30-30' => 'gid://shopify/ProductVariant/49386435936489',
    '30-32' => 'gid://shopify/ProductVariant/49386435838185',
    '32-30' => 'gid://shopify/ProductVariant/49386435969257',
    '32-32' => 'gid://shopify/ProductVariant/49386436002025',
    '34-30' => 'gid://shopify/ProductVariant/49386436034793',
    '34-32' => 'gid://shopify/ProductVariant/49386436067561',
];

function buildCheckoutLines(array $items, bool $released): array
{
    if (!$released) {
        throw new DomainException('The drop is not open yet.');
    }
    if (!$items || count($items) > 250) {
        throw new DomainException('Your cart is empty or has too many separate items.');
    }

    $lines = [];
    $slashTotal = 0;
    foreach ($items as $item) {
        if (!is_array($item)) {
            throw new DomainException('An item in your cart is invalid. Please remove it and try again.');
        }
        $key = $item['productKey'] ?? null;
        $waist = filter_var($item['waist'] ?? null, FILTER_VALIDATE_INT);
        $inseam = filter_var($item['inseam'] ?? null, FILTER_VALIDATE_INT);
        $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
        if (!in_array($waist, [28, 30, 32, 34, 36], true)
            || !in_array($inseam, [30, 32], true)
            || $quantity === false || $quantity < 1 || $quantity > 500) {
            throw new DomainException('An item has an invalid size or quantity. Please update your cart.');
        }

        if ($key === 'blue' || $key === 'black') {
            $slashTotal += $quantity;
            if ($slashTotal > 500) {
                throw new DomainException('Slash preorders are limited to 500 pairs in total.');
            }
            $variant = SLASH_PREORDER_VARIANTS[$key];
            $attributes = [
                ['key' => 'Color', 'value' => $key === 'blue' ? 'Indigo' : 'Black'],
                ['key' => 'Waist', 'value' => (string) $waist],
                ['key' => 'Inseam', 'value' => (string) $inseam],
            ];
        } elseif ($key === 'overstock') {
            $variant = OVERSTOCK_VARIANTS["$waist-$inseam"] ?? null;
            if (!$variant) {
                throw new DomainException('The selected Yoke Midnight size is not available for checkout. Please remove it or select another size.');
            }
            $attributes = [
                ['key' => 'Waist', 'value' => (string) $waist],
                ['key' => 'Inseam', 'value' => (string) $inseam],
            ];
        } else {
            throw new DomainException('Your cart contains an older or unavailable product. Please remove it and add the current product again.');
        }

        // Combine identical selections, but keep distinct colors/sizes separate.
        $lineKey = json_encode([$variant, $attributes]);
        if (isset($lines[$lineKey])) {
            $lines[$lineKey]['quantity'] += $quantity;
            if ($lines[$lineKey]['quantity'] > 500) {
                throw new DomainException('The selected quantity is too high.');
            }
        } else {
            $lines[$lineKey] = [
                'merchandiseId' => $variant,
                'quantity' => $quantity,
                'attributes' => $attributes,
            ];
        }
    }

    return array_values($lines);
}
