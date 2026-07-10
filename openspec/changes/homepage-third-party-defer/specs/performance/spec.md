## MODIFIED Requirements

### Requirement: Third-party script deferral
Non-critical third-party scripts (GTM, pixels, chat widgets, review/social/video App embeds) SHALL NOT block first contentful paint or execute during initial page load on the homepage. Scripts that are not required for first-viewport render MUST use async or defer, or load after user interaction / idle callback, or mount only after their host element enters the viewport (IntersectionObserver). App embeds that render no first-viewport content on the homepage SHALL NOT initialize their JavaScript before user interaction or viewport visibility.

#### Scenario: GTM does not block render
- **WHEN** homepage HTML is parsed
- **THEN** GTM script tag uses async or is injected after DOMContentLoaded

#### Scenario: Theme-controlled third-party script defers to interaction
- **WHEN** the homepage loads and the Elevate AB `redirect.js` (or similar theme-owned third-party `<script src>`) is present
- **THEN** the script is NOT requested before first user interaction (`scroll` / `click` / `touchstart` / `keydown`) or idle callback

#### Scenario: Below-fold App embed mounts on viewport entry
- **WHEN** the homepage first paints and a Firework / Instafeed (or similar) embed sits below the first viewport
- **THEN** its initialization JavaScript does NOT execute until the embed's container scrolls into view
- **AND** the embed renders and functions normally once visible

#### Scenario: Non-homepage behavior unchanged
- **WHEN** a product, collection, or cart template loads the same third-party scripts
- **THEN** those scripts load with their existing (immediate) timing, unaffected by the homepage deferral

## ADDED Requirements

### Requirement: Homepage Total Blocking Time budget
The homepage SHALL keep Total Blocking Time (TBT) below 400ms measured on GTmetrix desktop (San Francisco, Chrome) using the same location/settings as baseline report `eurAI74y`. Third-party JavaScript execution during initial load SHALL be the primary lever tracked against this budget.

#### Scenario: Homepage TBT meets budget after deferral
- **WHEN** a GTmetrix desktop test runs on `https://www.level8cases.com/` after the deferral is deployed
- **THEN** reported TBT is < 400ms
- **AND** GTmetrix Grade is ≥ B (score ≥ 80)

### Requirement: Third-party script inventory and execution budget
The theme SHALL maintain a documented inventory of homepage third-party scripts recording, for each script/App: source, whether it renders first-viewport content, measured main-thread execution time, and the chosen deferral strategy. Each retained homepage third-party script MUST justify its first-load execution cost against the TBT budget.

#### Scenario: Inventory recorded before and after deferral
- **WHEN** the change is implemented
- **THEN** an inventory lists Firework, Instafeed, Judge.me, Elevate AB, TranslationLab (and any others) with execution time and deferral decision
- **AND** each script marked non-first-viewport is deferred to interaction, idle, or viewport visibility

#### Scenario: App functionality verified after deferral
- **WHEN** each deferred App is exercised on its intended page/position
- **THEN** the App renders and behaves as before deferral (no lost functionality)
