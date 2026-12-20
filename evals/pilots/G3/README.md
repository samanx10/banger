# G3 pilot: analytics landing and pricing

This is one exploratory pair, not a benchmark result. Both GPT-6 Sol builders received the same fixed G3 brief, a fresh session, and one implementation pass. The control did not receive Banger instructions. The treatment read the Banger skill. The builders produced standalone HTML files. No human edited either output.

The brief was: "A landing page with pricing for a privacy-friendly website analytics tool for small businesses. Free and paid plans. Must feel trustworthy, not salesy."

The [control source](control/index.html) and [treatment source](banger/index.html), desktop and mobile screenshots, and automated checks are preserved in this directory. The source is a concept prototype, not a working analytics product.

| Check | Control | With Banger |
|---|---:|---:|
| Horizontal overflow, 320 and 375 px | None | 4 px at 320, 1 px at 375 |
| Browser errors | 0 | 0 |
| Axe violations at 375 px | 1 color contrast, 11 nodes | 1 color contrast, 3 nodes; 1 heading order, 1 node |

A masked screenshot reviewer scored the control 8.1/10 for visual craft and the Banger build 8.7/10. The reviewer scored usability 7.5 and 7.2 respectively. The Banger build was judged more distinctive. Both are concept prototypes with limited conversion paths: the control's email form only saves a browser preference, while the Banger plan buttons open a details dialog with a copy action and no signup. The reviewer inspected 1440 and 375 px screenshots only; these judgments do not establish working flows or full accessibility. A single model reviewer and one pair cannot support a general improvement claim.

This pilot exposed two useful issues for the next run: the treatment needs mobile overflow and heading checks before handoff, and both arms need explicit functional acceptance criteria. The full six-brief protocol is in [USAGE.md](../../USAGE.md). No aggregate score is published.
