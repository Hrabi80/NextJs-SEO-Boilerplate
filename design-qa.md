# Portfolio case studies design QA

The [TunisiaCars desktop reference](</home/hrabi/Downloads/Case study · TunisiaCars · Desktop.png>) is 1440 × 3805 pixels. The [English desktop capture](/tmp/cs-case-study/desktop.png) is 1440 × 3676 pixels from a 1440 × 1050 CSS viewport at device scale factor 1. Both images show the full page. The [Arabic mobile capture](/tmp/cs-case-study/mobile-ar.png) is 390 × 4972 pixels from a 390 × 844 CSS viewport at device scale factor 1.

## Findings

- The full-page layout follows the reference order, grid, and spacing. The typography uses the site's Inter and Noto Sans Arabic families. The English headline wraps at the same point as the reference, and the Arabic mobile layout fits the viewport without horizontal overflow. [Full-page comparison](/tmp/cs-case-study/comparison-full.jpg) · [Hero comparison](/tmp/cs-case-study/comparison-top.jpg)
- The page uses the existing orange sector label, neutral surfaces, and blue links. It shares the current navbar, footer, and project card styles with the portfolio index.
- The illustrations and galleries are sharp at the reviewed widths. The TunisiaCars gallery shows the public rental search and vehicle catalogue. The other case studies each show two relevant public pages. [Gallery and live-link comparison](/tmp/cs-case-study/comparison-details.jpg)
- The case-study text and labels are complete in English, French, and Arabic. The desktop browser checks passed for portfolio links, related work, the breadcrumb, switching languages while keeping the project slug, and both live-site links. The Arabic mobile route rendered right to left. All six images decoded on each project page, and the browser reported no console errors.

## Comparison history

- The first capture showed the hero starting above the reference position and the outlined live-site button blending into the background. Increased the desktop spacing around project facts and restored the button's visible border. [Hero comparison](/tmp/cs-case-study/comparison-top.jpg) · [Live-link comparison](/tmp/cs-case-study/comparison-details.jpg)
- The reference's 16:10 media frame clipped labels on the existing project illustrations. The related cards use the portfolio's native 2:1 frame, which displays each full illustration. The focused recapture was taken after the cards scrolled into view and their entrance animations completed. [Related-work comparison](/tmp/cs-case-study/comparison-related.jpg)

final result: passed

## Content switcher design QA

The source is the 1068 × 780 screenshot attached to the request and the live Scroll expertise section with its second option selected. The local capture uses the selected Co-Scaling product option. Both desktop browser captures used a 1068 × 900 CSS viewport at device scale factor 1. The live section crop is 1068 × 1112 pixels, including its surrounding spacing. The preview crop is 896 × 748 pixels. The comparison scales both crops to equal display widths so the card and panel proportions can be compared. [Live reference](https://agence-scroll.com/en) · [Side-by-side comparison](/tmp/cs-switcher-comparison.png) · [Desktop preview](/tmp/cs-switcher-final-1068.png)

- The desktop layout pairs a split heading and introduction with a roughly 45:55 grid of compact cards and a shared panel. The selected option uses the Co-Scaling blue background, with a directional arrow and wrapping badges. The panel keeps the reference order of media, category, heading, description, related links and action.
- The preview uses the project's Inter and Cairo fonts, orange eyebrow, semantic borders and card radii. The original TuniCab artwork fits the reserved media area, and the example copy describes Co-Scaling services and projects.
- The 820px tablet view retains both columns. At 390px the cards become a swipeable row above the panel. The Arabic example mirrors the row and arrow direction, wraps longer labels, and shows a dark panel with its media slot omitted. [Tablet preview](/tmp/cs-switcher-final-820.png) · [Mobile preview](/tmp/cs-switcher-final-390.png) · [Arabic preview](/tmp/cs-switcher-final-rtl.png)
- Chromium activated all five cards and decoded their artwork at each viewport with zero browser errors. All eight distinct preview link destinations returned successful responses directly.

The first comparison showed short option rows alongside a tall panel and an outlined action with a transparent border. The final capture shows the adjusted desktop card spacing and panel text density, and a visible outline on the action. The accessibility pass also identified a mismatch between visible card text and accessible names and a rotation control displayed under reduced motion. Tabs now derive their names from the visible content, and the rotation control hides under reduced motion. [Final desktop preview](/tmp/cs-switcher-final-1068.png) · [Final reduced-motion preview](/tmp/cs-switcher-final-rtl.png)

final result: passed

## Content layouts design QA

The layout diagrams in the brief describe the content media split, sticky pane, asymmetric grid and timeline. The development preview was captured in Chromium at 1180, 820 and 390 CSS pixels wide with reduced motion enabled. Each preview fit the viewport, and Chromium reported zero console errors while rendering the layouts.

- The media and copy align side by side with the project's heading and body scale. The original TuniCab illustration keeps its aspect ratio. On mobile the title and copy precede the media. [Desktop media split](/tmp/cs-priority-content-media-1180.png) · [Mobile media split](/tmp/cs-priority-content-media-390.png)
- The sticky summary remains beside the taller process list on desktop and stacks above it on mobile. The keyboard-scrollable variant keeps the full summary reachable in a short viewport. [Desktop sticky layout](/tmp/cs-priority-sticky-content-1180.png) · [Mobile sticky layout](/tmp/cs-priority-sticky-content-390.png)
- The bento grid uses existing surfaces and card radii. The featured card spans two rows on desktop, and the single-column mobile layout follows the DOM order. [Desktop bento grid](/tmp/cs-priority-bento-grid-1180.png) · [Mobile bento grid](/tmp/cs-priority-bento-grid-390.png)
- The timeline draws a continuous connector through the numbered markers. It runs horizontally on wide screens and vertically on mobile. The ordered headings remain visible with JavaScript disabled. [Desktop timeline](/tmp/cs-priority-content-timeline-1180.png) · [Mobile timeline](/tmp/cs-priority-content-timeline-390.png)
- A browser check applied RTL and dark theme to all four previews and inserted a longer Arabic media heading. The scoped axe scan found no violations, and the desktop and mobile viewports had no horizontal overflow.

final result: passed
