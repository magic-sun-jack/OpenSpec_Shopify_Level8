# App Governance

App inventory, redundancy control, script injection audit, and clean uninstall standards.

## Requirements

### Requirement: App embed inventory
The theme SHALL maintain a documented inventory of all App embed blocks in `settings_data.json`, including app name, purpose, affected templates, and owner.

#### Scenario: App inventory is complete
- **WHEN** the app inventory document is compared against `settings_data.json` app embed blocks
- **THEN** every active app embed is listed with purpose and owner

### Requirement: No redundant app functionality
The theme MUST NOT run multiple apps providing the same function (e.g., two popup apps, two review systems, duplicate pixel tracking) unless explicitly justified and documented.

#### Scenario: Single popup app active
- **WHEN** the app inventory is reviewed
- **THEN** at most one popup/overlay app is active for the same trigger (exit intent, spin wheel, etc.)

### Requirement: Controlled script injection
App-injected scripts SHALL be auditable. Apps that inject render-blocking scripts into `<head>` MUST be flagged for deferral, replacement, or removal.

#### Scenario: Blocking app script flagged
- **WHEN** a performance audit identifies a render-blocking app script
- **THEN** the script is logged in the app inventory with a "needs optimization" flag

### Requirement: Clean uninstall
When an app is removed, all theme-resident artifacts (Liquid snippets, CSS, JS references) related to that app SHALL be removed within one release cycle.

#### Scenario: Removed app leaves no Liquid references
- **WHEN** an app is uninstalled from Shopify admin
- **THEN** no orphaned `render` tags or script references to that app remain in theme files after the next release
