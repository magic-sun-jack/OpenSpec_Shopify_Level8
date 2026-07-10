# Scrolling Text Section

Theme Editor controls and display modes for the scrolling-text (marquee) announcement section.

## Requirements

### Requirement: Scrolling toggle in Theme Editor
The scrolling-text section SHALL expose a checkbox setting `enable_scrolling` labeled for merchants to control whether the announcement text animates. The default value MUST be `true` so existing storefronts retain current scrolling behavior without manual migration.

#### Scenario: New section defaults to scrolling enabled
- **WHEN** a merchant adds a new scrolling-text section in Theme Editor
- **THEN** `enable_scrolling` is checked by default and the text scrolls on the storefront

#### Scenario: Existing section instances remain scrolling
- **WHEN** a scrolling-text section that existed before this change renders on the storefront
- **THEN** the text continues to scroll unless the merchant explicitly disables the setting

### Requirement: Static display when scrolling disabled
When `enable_scrolling` is `false`, the section SHALL display the announcement text once in a static, readable layout without CSS marquee animation. The text content, link, color scheme, and font size MUST remain configurable and visible.

#### Scenario: Static mode shows single text
- **WHEN** `enable_scrolling` is disabled and the section renders
- **THEN** exactly one instance of the announcement text is visible (not duplicated 35 times)
- **AND** no `scrolling-text` keyframe animation is applied

#### Scenario: Static mode preserves link
- **WHEN** `enable_scrolling` is disabled and a link URL is configured
- **THEN** clicking the text navigates to the configured URL

### Requirement: Scrolling mode preserves existing behavior
When `enable_scrolling` is `true`, the section SHALL behave identically to the pre-change implementation: duplicated spans, direction (`left`/`right`), speed, and text spacing settings all apply.

#### Scenario: Scrolling mode uses animation
- **WHEN** `enable_scrolling` is enabled and direction is `left`
- **THEN** the inner marquee element uses the `scrolling-text` CSS animation at the configured speed

### Requirement: Countdown compatibility
When the countdown timer is enabled alongside scrolling, both features SHALL work together regardless of scroll toggle state. When scrolling is disabled and countdown is enabled, the static text and countdown MUST display side by side using the existing flex layout.

#### Scenario: Static text with countdown
- **WHEN** `enable_scrolling` is false and `show_countdown` is true
- **THEN** static announcement text and countdown timer both render without overlap or layout break

### Requirement: Reduced motion respect
When the user has `prefers-reduced-motion: reduce` enabled, the section SHALL NOT animate even if `enable_scrolling` is true.

#### Scenario: OS reduced motion overrides scroll setting
- **WHEN** `enable_scrolling` is true and the visitor's OS requests reduced motion
- **THEN** the text displays statically without animation
