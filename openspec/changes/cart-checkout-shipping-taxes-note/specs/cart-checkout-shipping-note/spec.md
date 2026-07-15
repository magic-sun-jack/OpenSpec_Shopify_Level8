## ADDED Requirements

### Requirement: Checkout note above checkout button
The cart page and cart drawer SHALL display the note text **Shipping and taxes calculated at checkout** immediately above the primary checkout button when the cart has line items.

#### Scenario: Cart page shows note above checkout
- **WHEN** a visitor views the cart page with at least one item
- **THEN** the note appears directly above the checkout submit button
- **AND** the visible wording is `Shipping and taxes calculated at checkout` (with Shipping as a link label)

#### Scenario: Cart drawer shows note above checkout
- **WHEN** a visitor opens the cart drawer with at least one item
- **THEN** the note appears directly above the drawer checkout submit button
- **AND** the wording matches the cart page note

### Requirement: Shipping links to shipping policy page
The word **Shipping** in the note MUST be an HTML link that navigates to the store shipping policy page at path `/pages/shipping` (or the resolved URL for the page whose handle is `shipping`).

#### Scenario: Shipping click navigates on same browsing context
- **WHEN** a visitor clicks the Shipping link in the checkout note
- **THEN** the browser navigates to `/pages/shipping` (or the resolved shipping page URL)
- **AND** the link does not force `target="_blank"`

#### Scenario: Remainder of sentence is plain text
- **WHEN** the note renders
- **THEN** the text after the Shipping link reads ` and taxes calculated at checkout`
- **AND** the words `taxes` and `checkout` are not separate links

### Requirement: Note copy is locale-driven
The note markup (including the Shipping anchor) SHALL be provided via a theme locale translation key under `cart.general`, not hard-coded English strings in Liquid.

#### Scenario: English default locale provides the sentence
- **WHEN** the storefront uses the default English locale
- **THEN** the translation key resolves to the Shipping-linked sentence described above

#### Scenario: Empty cart does not require the note
- **WHEN** the cart has zero items and empty-cart UI is shown
- **THEN** the checkout note is not required to appear (empty state may omit checkout controls)
