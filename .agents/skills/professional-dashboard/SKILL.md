---
name: professional-dashboard
description: "Implement data-dense analytics screens when chart semantics, React Flow graphs, filter synchronization or responsive application layout drives the work."
---

# Professional dashboard

Start from the decision the user makes. Define the grain of a row, time zone, aggregation, denominator and treatment of missing values. Keep filters, selection and date bounds in one state model so chart marks, table rows and graph details refer to the same records. Distinguish an empty result, delayed data, an error and a measured zero.

Use Recharts for conventional chart interactions. Use D3 for custom scales, aggregation or layout, giving either React or D3 ownership of each DOM subtree. Give responsive chart containers measurable dimensions. Use React Flow for editable node/edge relationships, keep stable IDs, memoize node types and provide explicit labels for handles and actions.

For a service-health dashboard, selecting a node filters a latency time series and the incident table to the same service. Plot gaps for missing intervals. Derive an aggregate error rate from total errors divided by total requests; a zero denominator yields unavailable. Show units and the active time range alongside the chart. At narrow widths, move secondary details below the primary chart and let wide tables scroll within their own labeled region.

Expose a keyboard-accessible node list and a table or textual summary for the plot. Use labels or line patterns in addition to color. With reduced motion, update values directly and avoid animated graph fit or chart entrances. Check long labels, dense series, no data, narrow layouts and selection after filtering. For choosing a visual style or chart vocabulary, use the existing UI/UX Pro Max guidance.
