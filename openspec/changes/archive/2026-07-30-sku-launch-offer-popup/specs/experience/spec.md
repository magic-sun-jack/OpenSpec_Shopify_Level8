## ADDED Requirements

### Requirement: Figma PC coupon bar layout
On desktop viewports, the inline coupon bar SHALL match Figma node [1236:275](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1236-275&m=dev) when both message and code sections are present.

#### Scenario: PC horizontal layout with both sections
- **WHEN** viewport width is ≥ 750px and both message and code are configured
- **THEN** the bar uses a single-row layout: gift icon + message on the left, dashed code box with code and `COPY CODE` button on the right
- **AND** container background is `#F0EDE2`, text/border `#696143`, button `#222` / `#F4E29C`, border-radius 8px

#### Scenario: PC message-only layout
- **WHEN** viewport width is ≥ 750px and only message is configured
- **THEN** the bar shows the gift icon and message row only
- **AND** no dashed code box is rendered

#### Scenario: PC code-only layout
- **WHEN** viewport width is ≥ 750px and only code is configured
- **THEN** the bar shows the dashed code box with code and `COPY CODE` button
- **AND** no message row is rendered

### Requirement: Figma Mobile coupon bar layout
On mobile viewports, the inline coupon bar SHALL match Figma node [1239:545](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1239-545&m=dev) when both sections are present.

#### Scenario: Mobile two-row layout with both sections
- **WHEN** viewport width is < 750px and both message and code are configured
- **THEN** message row appears above the dashed code box row
- **AND** the code box is compact (~303×48px max, responsive width) with code left and button right inside the dashed border

#### Scenario: Mobile single-row when one section only
- **WHEN** viewport width is < 750px and only message or only code is configured
- **THEN** the bar shows a single compact row for the configured section

### Requirement: Inline placement above Add to cart
The coupon bar SHALL render immediately above the Add to cart button within the product buy buttons block.

#### Scenario: Placement in product flow
- **WHEN** the coupon bar is shown on a product page
- **THEN** it appears after variant picker (size/color) and before the Add to cart button
- **AND** it is not placed below description or other product tabs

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
- **WHEN** the gift icon renders in the message row
- **THEN** it uses `alt=""` or `aria-hidden` since message text conveys the offer
