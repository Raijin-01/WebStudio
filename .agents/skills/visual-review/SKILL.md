---
name: visual-review
description: "Inspect a running interface across viewports and states, diagnose screenshot regressions, or establish repeatable visual checks with the installed Playwright test runner."
---

# Visual review

Use the existing preview route or test harness and its declared fixtures. Capture the same state at a representative wide and narrow viewport, plus the width where the layout actually changes. Record route, browser, viewport, DPR, color scheme and motion preference when they affect the result. Seed the data, wait for fonts and decoded critical images, and expose an explicit ready state for async charts or WebGL.

For a chart that clips its legend on mobile, assert the legend is present, bring the component into view and snapshot that component. Scope the selector to an accessible name that the UI actually provides:

~~~ts
await page.emulateMedia({ reducedMotion: "reduce" });
await page.evaluate(() => document.fonts.ready.then(() => true));
const chart = page.getByRole("region", { name: "Daily revenue" });
await expect(chart).toHaveScreenshot("daily-revenue-mobile.png", {
  animations: "disabled",
});
~~~

Set the viewport in the test or project. CSS animation suppression does not settle canvas or JS frame loops; freeze their clock or render a deterministic pose. Inspect actual, expected and diff images at native size. Fix the cause, repeat the original capture and update a baseline only for an intended visual change. Keep data errors and shifting content visible during diagnosis.

Walk the flow with Tab, Shift+Tab, Enter and Escape as applicable. Inspect focus visibility, accessible names, reflow at high zoom, contrast, and the reduced-motion path. Screenshots alone cannot establish keyboard behavior or screen-reader semantics. Report observations with the state, reproduction steps and remaining untested modes. Use Impeccable for aesthetic critique when the question goes beyond observable regressions.
