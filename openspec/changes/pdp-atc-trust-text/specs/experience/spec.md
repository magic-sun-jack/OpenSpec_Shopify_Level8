## ADDED Requirements

### Requirement: Trust line gated by trust badges setting
The trust line below Add to Cart SHALL display only when the Header section `show_trust_badges` setting is enabled for the visitor's current market.

#### Scenario: Copy shown when trust badges enabled for market
- **WHEN** a visitor views a standard product page in a market where `show_trust_badges` is true
- **AND** the trust line feature is active (Elevate Variation or Phase 2 theme)
- **THEN** the trust line appears directly below the Add to Cart / payment buttons group

#### Scenario: Copy hidden when trust badges disabled for market
- **WHEN** a visitor views a standard product page in a market where `show_trust_badges` is false (e.g. UK per current theme context)
- **THEN** no trust line appears below Add to Cart

#### Scenario: Phase 1 reads existing theme DOM signal
- **WHEN** Phase 1 Elevate Variation script runs
- **THEN** it reads `#header-trust-badges-setting[data-show-trust-badges]` without modifying theme files
- **AND** injection occurs only when the attribute value is `true`

### Requirement: Market-specific trust copy
Trust copy below Add to Cart SHALL differ by country/market (Shopify Market handle and/or storefront hostname).

#### Scenario: US market shows US copy
- **WHEN** the resolved market is `us`
- **THEN** the US-configured desktop and mobile copy is displayed

#### Scenario: EU market shows EU copy
- **WHEN** the resolved market is `eu`
- **THEN** the EU-configured desktop and mobile copy is displayed

#### Scenario: Canada market shows Canada copy
- **WHEN** the resolved market is `canada`
- **THEN** the Canada-configured desktop and mobile copy is displayed

#### Scenario: Market resolution fallback
- **WHEN** market cannot be determined from `data-market-handle` on the product form
- **THEN** the script MAY resolve market from `window.location.hostname` mapping
- **AND** falls back to `default` copy when no match exists

#### Scenario: Phase 1 copy in Elevate reference script
- **WHEN** Phase 1 is active
- **THEN** per-market desktop and mobile copy are defined in `COPY_BY_MARKET` within `scripts/elevateab/pdp-atc-trust-text.js`

### Requirement: Separate Desktop and Mobile copy per market
Each market SHALL support independently configured desktop and mobile copy strings.

#### Scenario: Desktop viewport shows market desktop copy
- **WHEN** viewport width is ≥ 1280px and trust line is visible
- **THEN** the current market's desktop copy is displayed

#### Scenario: Mobile viewport shows market mobile copy
- **WHEN** viewport width is < 1280px and trust line is visible
- **THEN** the current market's mobile copy is displayed

### Requirement: Single-line presentation where possible
The trust line SHALL use compact typography and prefer a single-line layout on typical viewports (12px, `#666`, line-height 1.5).

#### Scenario: Desktop single-line preference
- **WHEN** viewport width is ≥ 1280px and default-length copy is configured
- **THEN** the text prefers a single line with `white-space: nowrap`

#### Scenario: Mobile centered single-line preference
- **WHEN** viewport width is < 1280px
- **THEN** the text is center-aligned and prefers single-line display on typical mobile widths

### Requirement: External CSS/JS A/B testing via Elevate (Phase 1)
Phase 1 SHALL deliver trust line via Elevate without modifying `Motion/` theme files.

#### Scenario: Elevate Control shows no trust line
- **WHEN** a visitor is in the Elevate Control group
- **THEN** no trust line appears below Add to Cart

#### Scenario: Elevate Variation respects trust badges gate
- **WHEN** a visitor is in the Elevate Variation group but `show_trust_badges` is false for their market
- **THEN** no trust line is injected

#### Scenario: Variation injects when gate passes
- **WHEN** a visitor is in the Variation group, `show_trust_badges` is true, and page is a standard PDP
- **THEN** the market-appropriate trust line appears below Add to Cart

### Requirement: Post-experiment theme rollout (Phase 2)
After A/B success, the theme SHALL render the trust line natively, still gated by `show_trust_badges` with per-market copy configuration.

#### Scenario: Phase 2 theme respects trust badges gate
- **WHEN** Phase 2 is deployed and `show_trust_badges` is false for a market
- **THEN** no trust line renders below Add to Cart for that market

#### Scenario: Phase 2 per-market copy from Theme Editor or context JSON
- **WHEN** Phase 2 is deployed
- **THEN** merchants can configure different Desktop / Mobile copy per market (e.g. via `header-group.context.*.json` or Header market settings)
