## ADDED Requirements

### Requirement: Checkout note above checkout button
The cart page and cart drawer SHALL display the note text **Taxes and shipping calculated at checkout** immediately above the primary checkout button when the cart has line items and the note is enabled (via theme setting or external A/B variation).

#### Scenario: Cart page shows note above checkout
- **WHEN** a visitor views the cart page with at least one item and the note is enabled
- **THEN** the note appears directly above the checkout submit button
- **AND** the visible wording is `Taxes and shipping calculated at checkout` (with shipping as a link label)

#### Scenario: Cart drawer shows note above checkout
- **WHEN** a visitor opens the cart drawer with at least one item and the note is enabled
- **THEN** the note appears directly above the drawer checkout submit button
- **AND** the wording matches the cart page note

#### Scenario: Theme setting off hides theme-rendered note
- **WHEN** `cart_shipping_taxes_note_enable` is false and no external A/B variation is active
- **THEN** the theme-rendered note with `[data-cart-shipping-taxes-note]` is not visible to the visitor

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

### Requirement: External CSS/JS A/B testing via Elevate
The project SHALL provide external JavaScript and CSS reference files under `scripts/elevateab/` for Elevate Custom Code Experiments, enabling Control (no note) vs Variation (injected note) without enabling the theme setting.

#### Scenario: Elevate Control shows no note
- **WHEN** a visitor is in the Elevate Control group and the theme setting is off
- **THEN** no shipping/taxes note appears above the checkout button on cart page or drawer

#### Scenario: Elevate Variation injects note on cart page and drawer
- **WHEN** a visitor is in the Elevate Variation group with the reference JS/CSS applied
- **AND** the cart has at least one item
- **THEN** the note appears directly above `.cart__checkout-wrapper` on `/cart` and inside the cart drawer on any page
- **AND** the wording and shipping link behavior match the theme implementation

#### Scenario: Variation does not duplicate visible theme note
- **WHEN** the theme setting is on and the theme note is visible
- **AND** the Elevate Variation script runs
- **THEN** only one note appears above the checkout button (no duplicate insertion)

#### Scenario: Variation persists after cart AJAX updates
- **WHEN** a visitor in the Variation group adds or updates line items in the cart drawer
- **THEN** the note remains present above the checkout button after the drawer DOM updates

### Requirement: Theme DOM hook for post-experiment rollout
The cart page and cart drawer SHALL render a stable hook `[data-cart-shipping-taxes-note]` adjacent to the checkout wrapper so that post-A/B full rollout uses the theme setting alone.

#### Scenario: Theme hook present when setting off
- **WHEN** the theme setting is off
- **THEN** the hook element MAY exist in DOM but MUST NOT be visible
- **AND** external A/B tools MAY inject or show content without conflicting with a visible theme note

#### Scenario: Full rollout via theme setting
- **WHEN** the A/B experiment concludes in favor of the note and `cart_shipping_taxes_note_enable` is turned on
- **THEN** the note is visible from theme Liquid/locale without requiring Elevate injection scripts
