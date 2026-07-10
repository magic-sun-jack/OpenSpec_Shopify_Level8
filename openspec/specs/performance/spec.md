# Performance

Shopify theme performance standards for LEVEL8 Motion: Core Web Vitals, asset budgets, image optimization, and third-party script governance.

## Requirements

### Requirement: Mobile Core Web Vitals thresholds
The theme SHALL meet the following mobile thresholds on key templates (index, product, collection, cart): LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms, measured via Lighthouse or PageSpeed Insights on 4G throttling.

#### Scenario: Homepage passes CWV audit
- **WHEN** Lighthouse mobile audit runs on the homepage
- **THEN** LCP, CLS, and INP all score in the "Good" range

#### Scenario: Product page passes CWV audit
- **WHEN** Lighthouse mobile audit runs on a representative product page
- **THEN** LCP, CLS, and INP all score in the "Good" range

### Requirement: First-screen JavaScript budget
The theme SHALL limit render-blocking and synchronous JavaScript on first paint. Total JS transferred on initial load for index and product templates MUST NOT exceed 300 KB (compressed), excluding Shopify core and checkout scripts.

#### Scenario: Homepage JS size within budget
- **WHEN** network waterfall is captured on homepage first load
- **THEN** total theme-owned JS transfer size is ≤ 300 KB

### Requirement: First-screen CSS budget
Critical CSS SHALL be loaded via preload or inline; non-critical CSS MUST be deferred or loaded per-section. Total CSS on initial load MUST NOT exceed 150 KB (compressed) for index and product templates.

#### Scenario: Homepage CSS size within budget
- **WHEN** network waterfall is captured on homepage first load
- **THEN** total theme-owned CSS transfer size is ≤ 150 KB

### Requirement: Image optimization
All theme-rendered images SHALL use Shopify `image_url` filter with explicit width, height attributes to prevent CLS, `loading="lazy"` for below-fold images, and appropriate `sizes` for responsive srcset.

#### Scenario: Product gallery images have dimensions
- **WHEN** a product page renders its image gallery
- **THEN** each `<img>` tag includes explicit width and height attributes

#### Scenario: Below-fold images lazy-loaded
- **WHEN** a collection page renders product grid items below the first viewport
- **THEN** those images use `loading="lazy"`

### Requirement: Third-party script deferral
Non-critical third-party scripts (GTM, pixels, chat widgets) SHALL NOT block first contentful paint. Scripts that are not required for initial render MUST use async or defer, or load after user interaction / idle callback.

#### Scenario: GTM does not block render
- **WHEN** homepage HTML is parsed
- **THEN** GTM script tag uses async or is injected after DOMContentLoaded
