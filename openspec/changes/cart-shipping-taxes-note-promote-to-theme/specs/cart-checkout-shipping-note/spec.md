## Purpose

Shows a persistent shipping-and-taxes sentence above the cart checkout button, with shipping linking to the store shipping policy, without A/B injection or a theme toggle.

## ADDED Requirements

### Requirement: Checkout note above checkout button
The cart page and cart drawer SHALL display the note **Taxes and shipping calculated at checkout** immediately above the primary checkout button whenever the cart has line items. The note MUST be rendered by the theme for all visitors. The theme MUST NOT require a Theme Editor setting to show or hide this note.

#### Scenario: Cart page shows note above checkout
- **WHEN** a visitor views the cart page with at least one line item
- **THEN** the note appears directly above the checkout submit button
- **AND** the visible wording is `Taxes and shipping calculated at checkout` (with shipping as a link label)

#### Scenario: Cart drawer shows note above checkout
- **WHEN** a visitor opens the cart drawer with at least one line item
- **THEN** the note appears directly above the drawer checkout submit button
- **AND** the wording matches the cart page note

#### Scenario: Note remains after cart updates
- **WHEN** a visitor adds or changes line items and the cart drawer or cart page totals refresh
- **THEN** the note remains present above the checkout button without requiring an external script to re-insert it

### Requirement: Shipping link in note copy
The word **shipping** in the note MUST be an HTML link that navigates to the store shipping policy page at path `/pages/shipping` (or the resolved URL for the page whose handle is `shipping`).

#### Scenario: Shipping click navigates on same browsing context
- **WHEN** a visitor clicks the shipping link in the checkout note
- **THEN** the browser navigates to `/pages/shipping` (or the resolved shipping page URL)
- **AND** the link does not force `target="_blank"`

#### Scenario: Remainder of sentence is plain text
- **WHEN** the note renders
- **THEN** the text before the shipping link reads `Taxes and `
- **AND** the text after the shipping link reads ` calculated at checkout`
- **AND** the words `Taxes`, `and`, and `checkout` are not separate links

### Requirement: Note copy is locale-driven
The note markup (including the shipping anchor) SHALL be provided via a theme locale translation key under `cart.general`, not hard-coded English strings in Liquid.

#### Scenario: English default locale provides the sentence
- **WHEN** the storefront uses the default English locale
- **THEN** the translation key resolves to the shipping-linked sentence described above

#### Scenario: Empty cart does not require the note
- **WHEN** the cart has zero items and empty-cart UI is shown
- **THEN** the checkout note is not required to appear (empty state may omit checkout controls)

### Requirement: Empty legacy shipping line is not shown
The theme MUST NOT present a blank or duplicate shipping-at-checkout line in the cart drawer or cart page footer that exists only because `cart.general.shipping_at_checkout` is empty. Custom `cart_text` block content MAY still appear as a separate merchant-authored row and MUST NOT replace the dedicated taxes-and-shipping note.

#### Scenario: Drawer has no empty note row
- **WHEN** a visitor opens the cart drawer with line items
- **THEN** they see the dedicated taxes-and-shipping note above checkout
- **AND** they do not see an extra empty note row from the unused `shipping_at_checkout` translation

#### Scenario: Merchant cart_text does not replace the note
- **WHEN** the cart page section includes a `cart_text` block with custom copy
- **THEN** that copy may appear as its existing block row
- **AND** the dedicated taxes-and-shipping note still appears immediately above the checkout button

### Requirement: No shipping or tax estimate at cart
The cart page and cart drawer MUST NOT add a shipping or tax calculator, estimated totals, or live rate lookup as part of this note.

#### Scenario: Copy only, no estimate UI
- **WHEN** a visitor views the checkout note
- **THEN** they see the static sentence and shipping link only
- **AND** no additional control appears that estimates shipping or tax before checkout
