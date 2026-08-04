# OAIQ Measurement

OpenAI Measurement Pixel (ChatGPT Ads) ecommerce funnel events for LEVEL8 Motion: pixel initialization, cart/checkout tracking, and order completion via Customer Events.

## Requirements

### Requirement: Pixel initialization

The store MUST initialize the OpenAI Measurement Pixel in `<head>` using the official IIFE loader from the OpenAI documentation, with pixel ID `FUAKQPPXGehjzVrZ9JZQ2L`.

### Requirement: contents_viewed

WHEN a customer views a product detail page
THEN the theme MUST call `oaiq("measure", "contents_viewed", ...)` with `type: "contents"` and a `contents[]` array including `id`, `name`, and `content_type: "product"`.

### Requirement: items_added

WHEN a cart add request succeeds
THEN the theme MUST call `oaiq("measure", "items_added", ...)` with `type: "contents"`, integer `amount`, `currency`, and `contents[]`.

### Requirement: checkout_started (cart)

WHEN a customer submits the cart checkout form
THEN the theme MUST call `oaiq("measure", "checkout_started", ...)` with cart `amount`, `currency`, and `contents[]`.

### Requirement: checkout_started (dynamic)

WHEN a customer clicks a dynamic checkout button
THEN the theme MUST call `oaiq("measure", "checkout_started", ...)` with the same commerce payload shape.

### Requirement: order_created

WHEN checkout completes
THEN Customer Events MUST call `oaiq("measure", "order_created", ...)` with full commerce payload and `event_id: "order_" + orderId`.

### Requirement: No false checkout on PageFly ATC

The theme MUST NOT treat PageFly `data-checkout="same"` Add-to-Cart buttons as checkout initiation.
