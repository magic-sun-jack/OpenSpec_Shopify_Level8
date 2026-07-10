# Internationalization

Multi-market templates, currency, localization, and regional compliance for LEVEL8 Motion.

## Requirements

### Requirement: Market-specific templates
Templates that differ by market (US, Canada, EU, UK, UAE, International) SHALL use Shopify context templates (e.g., `product.context.eu.json`) rather than conditional Liquid hacks.

#### Scenario: EU product page uses context template
- **WHEN** a product page renders on the EU market
- **THEN** the template resolves to the EU context variant if one exists

### Requirement: Currency and price display
Prices SHALL render using Shopify's `money` filters with market-appropriate currency symbols and formatting. Hardcoded currency symbols MUST NOT appear in Liquid.

#### Scenario: UK market shows GBP
- **WHEN** a product page renders on the UK market
- **THEN** prices display in GBP using Shopify money formatting

### Requirement: Localized copy
User-facing strings SHALL use Shopify locale files (`locales/*.json`) for translatable text. Hardcoded English strings in Liquid MUST be minimized and tracked for localization.

#### Scenario: Add-to-cart button uses locale
- **WHEN** the storefront locale is set to French
- **THEN** the add-to-cart button text comes from locale files, not hardcoded English

### Requirement: Regional compliance
Markets requiring specific legal disclaimers, cookie consent, or shipping/tax notices SHALL render market-appropriate compliance content via configurable sections or snippets.

#### Scenario: EU market shows cookie consent
- **WHEN** a visitor accesses the EU market for the first time
- **THEN** a cookie consent banner appropriate for GDPR is displayed
