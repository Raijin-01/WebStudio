---
name: scroll-storytelling
description: "Build scroll-scrubbed chapters, pinned reveals or camera paths when document position must control a narrative through GSAP ScrollTrigger and optionally Lenis."
---

# Scroll storytelling

Start with semantic sections in reading order. Choose the heading or product detail each chapter must reveal. Map ScrollTrigger progress onto a timeline of named stops. Feed both camera position and look target from the same progress. Derive state from current progress so jumps, reverse scroll and browser restoration reach the same frame.

Use native scroll when it satisfies the brief. If Lenis is active, reuse the page's instance and ticker. For an owned Lenis instance with autoRaf disabled, the clock bridge is:

~~~ts
const tick = (seconds: number) => lenis.raf(seconds * 1000);
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(tick);
// On teardown
gsap.ticker.remove(tick);
lenis.off("scroll", ScrollTrigger.update);
~~~

Register ScrollTrigger once. Scope timelines and pin spacers to the component with gsap.context or matchMedia, revert on cleanup and destroy only a Lenis instance the component owns. Refresh measurements after size-changing fonts or media settle. Keep anchors and keyboard focus in sync with visible chapters.

For a three-chapter product teardown, scrub a wide shot into an exploded view and finish on the assembled detail. Use native heading anchors for direct jumps. At reduced motion or when pinning leaves too little reading space, display all chapters in flow with static keyframes. Test backward scrolling, deep links, keyboard navigation and remounting for duplicate tickers or spacers.
