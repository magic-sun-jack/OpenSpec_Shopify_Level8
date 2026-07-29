## ADDED Requirements

### Requirement: Figma PC coupon bar layout
On desktop viewports, the inline coupon bar SHALL match Figma node [1236:275](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1236-275&m=dev).

#### Scenario: PC horizontal layout
- **WHEN** viewport width is ≥ 750px and the bar is visible
- **THEN** the bar uses a single-row layout: gift icon + message on the left, dashed code box with code and `COPY CODE` button on the right
- **AND** container background is `#F0EDE2`, text/border `#696143`, button `#222` / `#F4E29C`, border-radius 8px

### Requirement: Figma Mobile coupon bar layout
On mobile viewports, the inline coupon bar SHALL match Figma node [1239:545](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1239-545&m=dev).

#### Scenario: Mobile two-row layout
- **WHEN** viewport width is < 750px and the bar is visible
- **THEN** message row appears above the dashed code box row
- **AND** the code box is compact (~303×48px max, responsive width) with code left and button right inside the dashed border

### Requirement: Compact non-modal presentation
The coupon UI SHALL NOT use a full-screen modal overlay.

#### Scenario: Inline placement
- **WHEN** the coupon bar is shown
- **THEN** it renders inline within the product page flow (not blocking the entire viewport with a backdrop)

#### Scenario: Entry animation
- **WHEN** the bar becomes visible
- **THEN** it MAY animate in (slide/fade) without obscuring the full page

### Requirement: Accessibility
The coupon bar SHALL remain accessible.

#### Scenario: Copy button is keyboard activatable
- **WHEN** the customer tabs to the copy button
- **THEN** it is focusable and activatable with Enter/Space

#### Scenario: Icon has decorative alt
- **WHEN** the gift icon renders
- **THEN** it uses `alt=""` or `aria-hidden` since message text conveys the offer
