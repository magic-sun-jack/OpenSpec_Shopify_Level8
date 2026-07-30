# Conversion

Product page conversion flow standards: variants, add-to-cart, inventory, and promotion compatibility.

## Requirements

### Requirement: Variant selection stability
Product pages SHALL update price, compare-at price, SKU, availability, featured image, and URL hash synchronously when a customer selects a different variant.

#### Scenario: Color change updates price
- **WHEN** a customer selects a variant with a different price
- **THEN** the displayed price updates without page reload

#### Scenario: Sold-out variant disables add-to-cart
- **WHEN** a customer selects a variant with zero inventory and no continue-selling
- **THEN** the add-to-cart button is disabled and shows sold-out text

### Requirement: Add-to-cart reliability
The add-to-cart flow SHALL support Ajax cart updates, display error messages on failure, and preserve cart state across page navigation.

#### Scenario: Successful Ajax add to cart
- **WHEN** a customer clicks add-to-cart on an available variant
- **THEN** the item is added to cart without full page reload and cart count updates

#### Scenario: Add-to-cart failure shows error
- **WHEN** add-to-cart fails due to inventory or API error
- **THEN** a user-visible error message is displayed near the button

### Requirement: Inventory and preorder logic
Products with preorder, limited stock, or metafield-driven availability SHALL display correct button states and messaging based on variant inventory and product tags/metafields.

#### Scenario: Preorder product shows preorder button
- **WHEN** a product is tagged or configured as preorder
- **THEN** the add-to-cart button displays preorder text instead of standard add-to-cart

### Requirement: Promotion and discount compatibility
Theme cart and product form logic SHALL NOT break when discount codes, automatic discounts, bundle apps, or free-gift apps are active.

#### Scenario: Free gift app does not break cart drawer
- **WHEN** a free-gift app adds a line item to cart
- **THEN** the cart drawer renders correctly with the gift item and updated total

### Requirement: SKU-triggered inline coupon bar
When a customer selects a product variant with a non-empty `custom.sku_launch_coupon_code` and/or non-empty `custom.sku_launch_offer_message`, the product page SHALL display an inline coupon bar matching the Figma design (not a full-screen modal). When both metafields are empty, the bar SHALL be hidden.

#### Scenario: Variant with message only shows message row
- **WHEN** a customer selects a variant with non-empty `custom.sku_launch_offer_message` and empty `custom.sku_launch_coupon_code`
- **THEN** the inline coupon bar appears with the gift icon and message text only
- **AND** the dashed code box and `COPY CODE` button are not shown

#### Scenario: Variant with code only shows code box
- **WHEN** a customer selects a variant with non-empty `custom.sku_launch_coupon_code` and empty `custom.sku_launch_offer_message`
- **THEN** the inline coupon bar appears with the dashed code box and coupon code
- **AND** the message row (gift icon + promotional text) is not shown
- **AND** no locale default message is used

#### Scenario: Variant with both fields shows full bar
- **WHEN** a customer selects a variant with both metafields non-empty
- **THEN** the inline coupon bar shows message row and dashed code box per Figma PC (node 1236:275) or Mobile (node 1239:545)

#### Scenario: Variant with neither field hides bar
- **WHEN** a customer selects a variant with both metafields empty
- **THEN** the inline coupon bar is hidden

#### Scenario: Default variant shows bar on page load when configured
- **WHEN** the page loads and `current_variant` has at least one non-empty offer metafield
- **THEN** the inline coupon bar is visible without requiring variant change
- **AND** only the configured sections (message and/or code) are shown

#### Scenario: Default variant with no configuration hides bar on load
- **WHEN** the page loads and `current_variant` has both offer metafields empty
- **THEN** no coupon bar is shown

### Requirement: Editable message and code, fixed button label
Promotional copy and coupon code SHALL be merchant-editable via metafields; the copy button label SHALL be fixed. The theme SHALL NOT substitute a locale default when message is empty.

#### Scenario: Message from metafield
- **WHEN** `custom.sku_launch_offer_message` is set on the variant
- **THEN** the bar displays that message text (plain text from Admin)

#### Scenario: Empty message shows no message row
- **WHEN** `custom.sku_launch_offer_message` is empty
- **THEN** the message row is not rendered
- **AND** the theme does not display `products.general.sku_launch_offer_message_default` or any other fallback promotional copy

#### Scenario: Code from metafield
- **WHEN** the code section is visible
- **THEN** the coupon code displayed matches `custom.sku_launch_coupon_code`

#### Scenario: Fixed copy button label
- **WHEN** the code section renders in any locale
- **THEN** the copy button shows the fixed locale string `COPY CODE` (not editable via Admin)

### Requirement: Message emphasis for amounts and percentages
When message text is displayed, dollar amounts and percentage values SHALL be visually emphasized in the message row.

#### Scenario: Dollar amount emphasis
- **WHEN** the message contains a substring matching `$` followed by digits (e.g. `$100`, `$1,234.56`)
- **THEN** that substring renders with `font-size: 24px` and `font-weight: 600`
- **AND** surrounding text remains at the base message style (14px / font-weight 500)

#### Scenario: Percentage emphasis including "up to X% off"
- **WHEN** the message contains a percentage such as `15%` (including within phrases like `up to 15% off`)
- **THEN** the numeric percentage including `%` renders with the same emphasis style as dollar amounts

#### Scenario: Plain message without emphasis tokens
- **WHEN** the message contains no `$` amount or `%` pattern (e.g. gift CTA copy)
- **THEN** the entire message renders at the base message style with no emphasis spans

### Requirement: Coupon code is copyable
When the code section is visible, the bar SHALL provide one-click copy of the coupon code.

#### Scenario: Copy button copies code
- **WHEN** the customer clicks `COPY CODE`
- **THEN** the coupon code is written to the clipboard
- **AND** the button shows brief success feedback then returns to `COPY CODE`

#### Scenario: Copy button absent without code
- **WHEN** the variant has no coupon code configured
- **THEN** no copy button is shown

#### Scenario: Copy fallback
- **WHEN** the Clipboard API is unavailable
- **THEN** the theme uses a fallback copy method without breaking the bar

### Requirement: Admin configuration fields
The feature SHALL use two optional variant-level metafields; at least one MUST be set for the bar to appear.

#### Scenario: Optional metafields with OR trigger
- **WHEN** a merchant configures the feature
- **THEN** either `custom.sku_launch_coupon_code` or `custom.sku_launch_offer_message` (or both) may be set
- **AND** the bar appears only when at least one is non-empty
