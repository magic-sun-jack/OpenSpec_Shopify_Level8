# Architecture

Section/snippet layering, configuration practices, and naming conventions for LEVEL8 Motion theme code.

## Requirements

### Requirement: Section and snippet layering
Reusable UI components MUST live in `snippets/`. Page-level configurable blocks MUST live in `sections/`. Layout files MUST NOT contain business logic beyond structural composition.

#### Scenario: Product card is a snippet
- **WHEN** a product card appears on collection, search, and featured-collection sections
- **THEN** all instances render via a shared snippet (e.g., `product-grid-item.liquid`)

#### Scenario: Layout contains no product logic
- **WHEN** `layout/theme.liquid` is inspected
- **THEN** it contains no product-specific Liquid logic beyond rendering sections

### Requirement: Configuration over hardcoding
Merchant-editable values (colors, text, toggles, collection picks) SHALL be exposed via `settings_schema.json` section settings, not hardcoded in Liquid.

#### Scenario: Banner text is configurable
- **WHEN** a hero banner section is added via Theme Editor
- **THEN** title, subtitle, and link are editable without code changes

### Requirement: Minimal code duplication
Identical Liquid logic appearing in 3 or more places MUST be extracted into a snippet or shared section block. Duplicated CSS/JS blocks MUST be consolidated into `assets/`.

#### Scenario: Price display is centralized
- **WHEN** price is displayed on product page, cart, and collection grid
- **THEN** all instances use a shared price-rendering snippet

### Requirement: Naming conventions
Files SHALL follow consistent naming: sections use kebab-case descriptive names (e.g., `hero-video.liquid`), snippets prefix with domain (e.g., `product-form.liquid`, `collection-grid.liquid`), PageFly exports use `pf-<id>` prefix.

#### Scenario: New section follows naming convention
- **WHEN** a developer adds a new custom section
- **THEN** the filename uses kebab-case and describes the section purpose
