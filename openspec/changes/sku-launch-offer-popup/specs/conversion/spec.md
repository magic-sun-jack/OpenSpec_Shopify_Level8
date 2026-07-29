## ADDED Requirements

### Requirement: SKU-triggered inline coupon bar
When a customer selects a product variant with a non-empty `custom.sku_launch_coupon_code`, the product page SHALL display an inline coupon bar matching the Figma design (not a full-screen modal).

#### Scenario: Variant with coupon code shows inline bar on selection
- **WHEN** a customer selects a variant whose `custom.sku_launch_coupon_code` is non-empty
- **THEN** an inline coupon bar appears with editable message text and coupon code per Figma PC (node 1236:275) or Mobile (node 1239:545)

#### Scenario: Variant without coupon code hides bar
- **WHEN** a customer selects a variant with no coupon code
- **THEN** the inline coupon bar is hidden

#### Scenario: Default variant with code shows bar on page load
- **WHEN** the page loads and `current_variant` has a non-empty coupon code
- **THEN** the inline coupon bar is visible without requiring variant change

#### Scenario: Default variant without code hides bar on load
- **WHEN** the page loads and `current_variant` has no coupon code
- **THEN** no coupon bar is shown until a variant with a code is selected

### Requirement: Editable message and code, fixed button label
Promotional copy and coupon code SHALL be merchant-editable; the copy button label SHALL be fixed.

#### Scenario: Message from metafield
- **WHEN** `custom.sku_launch_offer_message` is set on the variant
- **THEN** the bar displays that message text (e.g. "SAVE $100 with code")

#### Scenario: Message fallback
- **WHEN** `custom.sku_launch_offer_message` is empty but coupon code is set
- **THEN** the bar displays the theme locale default message

#### Scenario: Code from metafield
- **WHEN** the bar is visible
- **THEN** the coupon code displayed matches `custom.sku_launch_coupon_code`

#### Scenario: Fixed copy button label
- **WHEN** the bar renders in any locale
- **THEN** the copy button shows the fixed locale string `COPY CODE` (not editable via Admin)

### Requirement: Coupon code is copyable
The bar SHALL provide one-click copy of the coupon code.

#### Scenario: Copy button copies code
- **WHEN** the customer clicks `COPY CODE`
- **THEN** the coupon code is written to the clipboard
- **AND** the button shows brief success feedback then returns to `COPY CODE`

#### Scenario: Copy fallback
- **WHEN** the Clipboard API is unavailable
- **THEN** the theme uses a fallback copy method without breaking the bar

### Requirement: Admin configuration fields
The feature SHALL use two variant-level metafields for editable content.

#### Scenario: Required metafields
- **WHEN** a merchant configures the feature
- **THEN** `custom.sku_launch_coupon_code` triggers visibility
- **AND** `custom.sku_launch_offer_message` optionally sets promotional copy
