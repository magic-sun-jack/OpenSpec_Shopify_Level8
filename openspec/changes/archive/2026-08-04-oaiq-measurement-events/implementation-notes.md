# Implementation Notes: OAIQ 电商漏斗埋点

## Theme changes (applied — commit 89d71be9)


| File                    | Change                                                               |
| ----------------------- | -------------------------------------------------------------------- |
| `layout/theme.liquid`   | 官方 IIFE + init 在 `<head>`；product 页 `contents_viewed` 含 `contents[]` |
| `assets/oaiq-events.js` | `items_added` / `checkout_started` 完整 commerce payload               |


Theme-side tasks 1.1–1.6 are complete and deployed in the theme codebase.

## Customer Events Pixel (manual — Admin)

Paste in **Settings → Customer events → Add custom pixel**:

```js
(function (w, d, s, u) {
  if (w.oaiq) return;
  var q = function () { q.q.push(arguments); };
  q.q = [];
  w.oaiq = q;
  var js = d.createElement(s);
  js.async = true;
  js.src = u;
  var f = d.getElementsByTagName(s)[0];
  f.parentNode.insertBefore(js, f);
})(window, document, "script", "https://bzrcdn.openai.com/sdk/oaiq.min.js");

oaiq("init", { pixelId: "FUAKQPPXGehjzVrZ9JZQ2L" });

analytics.subscribe("checkout_completed", function (event) {
  var checkout = event.data.checkout;
  var currency = checkout.currencyCode;
  var amount = Math.round(parseFloat(checkout.totalPrice.amount) * 100);

  oaiq("measure", "order_created", {
    type: "contents",
    amount: amount,
    currency: currency,
    contents: checkout.lineItems.map(function (line) {
      return {
        id: String(
          (line.variant && line.variant.sku) ||
          (line.variant && line.variant.id) ||
          line.id
        ),
        name: line.title,
        content_type: "product",
        quantity: line.quantity
      };
    })
  }, {
    event_id: "order_" + checkout.order.id
  });
});
```

## Testing

1. Product page → `contents_viewed` 含 `contents[0].id` / `name`
2. Add to cart → `items_added` 含 `amount` / `currency` / `contents`
3. Checkout / Shop Pay → `checkout_started` 含购物车 items
4. Complete order → `order_created` 含 `event_id`（Customer Events）

Enable `debug: true` in theme editor (`request.design_mode`) or temporarily in Customer Events init during QA.