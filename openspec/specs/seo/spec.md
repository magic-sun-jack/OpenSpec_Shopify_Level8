# SEO

Semantic HTML, meta tags, structured data, and multi-market SEO standards for LEVEL8 Motion.

## Requirements

### Requirement: Semantic HTML structure
Every page template SHALL use exactly one `<h1>`, semantic landmarks (`<main>`, `<nav>`, `<header>`, `<footer>`), and heading hierarchy without skipped levels.

#### Scenario: Product page has single h1
- **WHEN** a product page renders
- **THEN** exactly one `<h1>` element contains the product title

#### Scenario: Collection page uses semantic landmarks
- **WHEN** a collection page renders
- **THEN** the page contains `<main>`, `<nav>`, and `<header>` elements

### Requirement: Meta tags and canonical URLs
The theme SHALL render canonical URLs, page titles, and meta descriptions via centralized snippets. Duplicate or missing canonical tags MUST NOT occur on any template.

#### Scenario: Product page has canonical
- **WHEN** a product page renders at its canonical URL
- **THEN** a `<link rel="canonical">` tag points to the same URL

#### Scenario: Paginated collection has self-referencing canonical
- **WHEN** a collection page renders with `?page=2`
- **THEN** the canonical tag references the current paginated URL or uses rel=prev/next as appropriate

### Requirement: JSON-LD structured data
The theme SHALL output valid JSON-LD Schema.org markup: Organization + WebSite on index, Product on product pages, CollectionPage on collection pages, BreadcrumbList on navigable pages.

#### Scenario: Homepage outputs Organization schema
- **WHEN** the homepage renders
- **THEN** a valid JSON-LD block with `@type: Organization` is present in `<head>` or `<body>`

#### Scenario: Product page outputs Product schema
- **WHEN** a product page renders with price and availability
- **THEN** a valid JSON-LD block with `@type: Product` includes name, price, currency, and availability

### Requirement: Multi-market SEO
Markets with distinct domains or subfolders SHALL have correct hreflang annotations, localized meta titles/descriptions, and no cross-market duplicate content without canonical resolution.

#### Scenario: EU market page has hreflang
- **WHEN** a product page renders on the EU market domain
- **THEN** hreflang tags reference equivalent pages in US, UK, and Canada markets

#### Scenario: Market-specific meta is localized
- **WHEN** a collection page renders on the UK market
- **THEN** the meta title and description use UK English copy, not US English defaults
