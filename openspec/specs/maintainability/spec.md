# Maintainability

Git workflow, Theme Editor sync, release process, and branch/environment naming for LEVEL8 Motion.

## Requirements

### Requirement: Git version control
All theme code changes SHALL be tracked in Git with meaningful commit messages following Conventional Commits (in Chinese). Direct edits on the live theme without Git backup MUST NOT occur.

#### Scenario: Changes committed before publish
- **WHEN** a developer prepares a theme update for production
- **THEN** all code changes exist in a Git commit with a descriptive message

### Requirement: Theme Editor vs code sync strategy
The team SHALL define which settings live in `settings_data.json` (Theme Editor) vs code. Changes to `settings_data.json` pulled from production MUST be reviewed before merge to avoid overwriting intentional code-side defaults.

#### Scenario: Settings sync is documented
- **WHEN** a new team member joins
- **THEN** a documented workflow explains how to pull/push Theme Editor settings vs code changes

### Requirement: Release process
Theme publishes SHALL follow: develop on unpublished theme → smoke test key flows → publish to live. Rollback plan (previous theme version) MUST be available.

#### Scenario: Pre-publish smoke test
- **WHEN** a theme is ready for production publish
- **THEN** smoke tests pass on homepage, product page, add-to-cart, and checkout entry for at least US and one additional market

#### Scenario: Rollback available
- **WHEN** a production publish causes a critical issue
- **THEN** the previous theme version can be re-published within 15 minutes

### Requirement: Branch and environment naming
Git branches SHALL reflect purpose (e.g., `feature/`, `fix/`, `线上主题`). Unpublished Shopify themes MUST be named to correspond with their Git branch or change ID.

#### Scenario: Branch maps to Shopify theme
- **WHEN** a developer works on branch `feature/hero-video-autoplay`
- **THEN** a corresponding unpublished Shopify theme exists with a matching name
