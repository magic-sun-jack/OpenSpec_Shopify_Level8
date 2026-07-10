# Spec: OAIQ Measurement Events

## Requirements

### REQ-OAIQ-001: Pixel initialization

The store MUST initialize the OpenAI Measurement Pixel in `<head>` using the official IIFE loader from the OpenAI documentation, with pixel ID `FUAKQPPXGehjzVrZ9JZQ2L`.

### REQ-OAIQ-002: contents_viewed

WHEN a customer views a product detail page
THEN the theme MUST call `oaiq("measure", "contents_viewed", ...)` with `type: "contents"` and a `contents[]` array including `id`, `name`, and `content_type: "product"`.

### REQ-OAIQ-003: items_added

WHEN a cart add request succeeds
THEN the theme MUST call `oaiq("measure", "items_added", ...)` with `type: "contents"`, integer `amount`, `currency`, and `contents[]`.

### REQ-OAIQ-004: checkout_started (cart)

WHEN a customer submits the cart checkout form
THEN the theme MUST call `oaiq("measure", "checkout_started", ...)` with cart `amount`, `currency`, and `contents[]`.

### REQ-OAIQ-005: checkout_started (dynamic)

WHEN a customer clicks a dynamic checkout button
THEN the theme MUST call `oaiq("measure", "checkout_started", ...)` with the same commerce payload shape.

### REQ-OAIQ-006: order_created

WHEN checkout completes
THEN Customer Events MUST call `oaiq("measure", "order_created", ...)` with full commerce payload and `event_id: "order_" + orderId`.

### REQ-OAIQ-007: No false checkout on PageFly ATC

The theme MUST NOT treat PageFly `data-checkout="same"` Add-to-Cart buttons as checkout initiation.
