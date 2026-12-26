---
name: data-and-forms
description: Design and build dashboards, charts, data tables and forms with concrete rules for chart choice, number display, data states, validation and input behaviour. Use for dashboards, analytics, reports, tables, settings, sign-up, checkout and any multi-field input.
---

# Data and Forms

Read only the half you need. Use the project's existing chart, table and form libraries. In Lean mode, check these in code and report "not visually verified".

## Dashboards and data

**Before drawing anything**, write one line per panel: the question it answers and what the person does next. Cut panels with no next action. Order by urgency: what needs action, then trend, then detail.

| Question | Use | Avoid |
|---|---|---|
| One current value | Number with unit, period and comparison | Gauge |
| Change over time | Line; bars for a few discrete periods | Pie, area with many series |
| Compare categories | Sorted horizontal bars | Radar, 3D |
| Part of a whole | One stacked bar; donut only for 2 to 4 parts | Pie with many slices |
| Exact values, many fields | Table | Chart |

- A stat without context is decoration. "₹4.2L" becomes "₹4.2L collected, 1 to 26 Dec, up 8% on the same days in Nov".
- Bar axes start at zero. A line axis may not, if the range is labelled. No dual y-axes: use two aligned charts.
- At most 5 or 6 series colours; group the rest as "Other". Label series directly where space allows. Never encode meaning by colour alone.
- Numbers: `Intl.NumberFormat`, `font-variant-numeric: tabular-nums`, right-aligned in tables, the same precision within a column. Show the time zone and "as of" time when data can be stale.
- Every chart has a title that states what is measured, a one-sentence text summary and a table or CSV of the same data. Tooltips work on focus and tap, not only hover.
- Tables: sticky header, left-aligned text, visible sort with `aria-sort`, filters kept in the URL, bulk actions only after selection. At 375px keep the identifying column and two key values, and move the rest into a row detail. Virtualise or paginate once rows reach the hundreds.
- States, per panel: loading (skeleton at final size), empty (why, plus an action), no results for this filter (with "Clear filters"), error (retry that panel only), partial or stale (say so).
- Test data: 0, 1, typical and 10,000 rows; negative, zero and very large values; a 60-character name; a missing value shown as "No data", not 0.

## Forms

**Fields.** Remove every field the task does not need now. One column, except short related pairs (expiry and CVC). Visible label above each field; a placeholder is an example, never the label. Mark the minority: "(optional)" when most are required.

**Input behaviour.** Set `type`, `inputmode`, `autocomplete` and `enterkeyhint`:

| Field | Attributes |
|---|---|
| Email | `type="email" autocomplete="email"` |
| Password | `autocomplete="current-password"` or `"new-password"`; allow paste and a show toggle |
| One-time code | `inputmode="numeric" autocomplete="one-time-code"`, one input, paste works |
| Phone | `type="tel" autocomplete="tel"` |
| Money | `inputmode="decimal"`, currency shown beside the field |
| Card | `inputmode="numeric" autocomplete="cc-number"`, accept spaces |

Use 16px or larger input text so iOS does not zoom on focus. Accept the formats people type and normalise them in code. Use a select only for 5 or more fixed choices; use radios below that.

**Validation.** Validate a field when the person leaves it, then on each change once it has shown an error. Never show an error while the first value is still being typed. The server validates again. The message says what to do: "Enter a date after 1 January 2026". Set `aria-invalid` and `aria-describedby`. On failed submit, keep every value, focus the first invalid field, and for long forms add an error summary with links.

**Submit.** Keep the button enabled until a request is in flight, then show progress on it and block double submits. Its label names the outcome ("Send invoice"). On network failure keep the input and offer retry. On success say what happened and what comes next.

**Long flows.** Show the step and total, allow going back without loss, save drafts, and show a review step before money or irreversible actions. Do not ask for the same information twice.

**Check:** complete it with keyboard only, with browser autofill, at 375px with the on-screen keyboard open, with a server error, and with a double click on submit.
