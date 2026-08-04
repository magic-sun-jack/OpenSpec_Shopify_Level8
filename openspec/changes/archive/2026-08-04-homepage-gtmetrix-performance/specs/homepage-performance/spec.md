## ADDED Requirements

### Requirement: Homepage defers GTM until first user interaction

On the homepage only (`template.name == 'index'`), the theme SHALL defer loading Google Tag Manager (`googletagmanager.com/gtm.js`) until the visitor performs a first user interaction (`scroll`, `click`, `touchstart`, or `keydown`). On all other templates, GTM MUST load immediately on page load as before this change.

The theme MUST NOT enable the `yett` third-party script deferral snippet as part of this change.

#### Scenario: Homepage GTM is not loaded before first interaction

- **WHEN** a visitor loads the homepage without scrolling, clicking, touching, or pressing a key
- **THEN** `googletagmanager.com/gtm.js` MUST NOT be requested
- **AND** Firework and Instafeed app scripts MUST load per their existing app block configuration

#### Scenario: Homepage GTM loads after first interaction

- **WHEN** a visitor on the homepage performs scroll, click, touchstart, or keydown
- **THEN** GTM MUST load and initialize without JavaScript errors in the browser console

#### Scenario: Non-homepage GTM loads immediately

- **WHEN** a visitor loads any non-homepage template (e.g. product, collection, cart)
- **THEN** GTM MUST load on page load without waiting for user interaction
- **AND** analytics behavior MUST match the pre-change immediate-load pattern

### Requirement: Homepage slideshow loads one eager LCP image variant

For the homepage slideshow first slide with separate desktop and mobile images, the theme SHALL eager-load and preload at most **one** image variant appropriate to the visitor's viewport. The non-visible variant MUST use lazy loading and MUST NOT emit a `rel=preload` hint.

#### Scenario: Desktop viewport receives single banner preload

- **WHEN** the homepage slideshow renders on a viewport wider than the mobile breakpoint
- **THEN** only the desktop banner image MUST be eager-loaded with high fetch priority
- **AND** the mobile banner image MUST be lazy-loaded
- **AND** the HTTP response MUST NOT include a preload link for the mobile banner image

#### Scenario: Mobile viewport receives single banner preload

- **WHEN** the homepage slideshow renders on a viewport at or below the mobile breakpoint
- **THEN** only the mobile banner image MUST be eager-loaded with high fetch priority
- **AND** the desktop banner image MUST be lazy-loaded
- **AND** the HTTP response MUST NOT include a preload link for the desktop banner image

### Requirement: Swiper assets load at most once per homepage

When the homepage includes multiple sections that use Swiper (slideshow banner and testimonials), Swiper CSS and JavaScript MUST be included at most once per page load.

#### Scenario: Duplicate Swiper assets are eliminated

- **WHEN** the homepage includes both the slideshow (spk-swiper) and testimonials sections
- **THEN** `swiper-bundle.min.css` MUST appear at most once in the document
- **AND** `swiper-bundle.min.js` MUST appear at most once in the document

#### Scenario: Single-slide slideshow skips Swiper

- **WHEN** the homepage slideshow has fewer than two enabled slides
- **THEN** Swiper CSS and JavaScript MUST NOT be loaded for the slideshow
- **AND** the banner MUST still render the visible slide correctly without carousel behavior

### Requirement: Homepage hero video defers download until near viewport

For homepage hero sections using a self-hosted MP4 (`video_url` contains `.mp4`), the theme MUST NOT download the full video during initial page load. Video playback MUST begin only when the section enters or nears the viewport.

#### Scenario: MP4 hero video uses preload none on initial load

- **WHEN** the homepage includes a hero video section with an MP4 URL and autoplay enabled in section settings
- **THEN** the `<video>` element MUST include `preload="none"` on initial HTML
- **AND** the video file MUST NOT be requested until the section is intersecting the viewport (with reasonable root margin)

#### Scenario: Video plays when scrolled into view

- **WHEN** the visitor scrolls the hero video section into the configured intersection threshold
- **THEN** the video MUST autoplay muted inline per section settings
- **AND** page functionality outside the video section MUST remain responsive

### Requirement: Disabled homepage sections remain in template JSON

The theme MUST retain disabled section and block configurations in `templates/index.json` so merchants can re-enable them in Theme Editor without restoring from backup. Performance work MUST NOT delete disabled sections solely to reduce template file size.

#### Scenario: Disabled interactive QA modal remains in index template

- **WHEN** the interactive QA modal section is disabled in Theme Editor
- **THEN** its configuration MUST remain in `templates/index.json`
- **AND** a backup MAY exist at `openspec/changes/homepage-gtmetrix-performance/backups/templates.index.json.backup` for disaster recovery only

## REMOVED Requirements

### Requirement: Homepage DOM excludes unused disabled sections

**Reason:** Disabled sections may be re-enabled in Theme Editor; deleting JSON config creates operational friction.

**Migration:** No action — keep existing disabled sections in `templates/index.json`. Backup file is optional recovery, not a deletion checklist.

### Requirement: Performance changes preserve Firework and Instafeed

All homepage performance optimizations MUST preserve the visible behavior and app block presence of Firework shoppable video and Instafeed on the homepage.

#### Scenario: Firework embed remains functional

- **WHEN** homepage performance changes are deployed
- **THEN** the Firework app section MUST still render and play shoppable video content
- **AND** no console errors from Firework scripts MUST be introduced by theme changes

#### Scenario: Instafeed grid remains functional

- **WHEN** homepage performance changes are deployed
- **THEN** the Instafeed app section MUST still render the Instagram feed
