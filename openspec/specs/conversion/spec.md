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
