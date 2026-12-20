# QA report — round {{N}} — {{project}}

## Gate summary (keep this exact key: the director checks it, and strict-mode hooks read it if installed)
hard_gates: {{PASS|FAIL}}

Evidence: every path below is project-relative and must exist, e.g. `evidence/round-{{N}}/<screen>__<state>__375.png`; cite every `axe*.json` file when axe ran.

Build/commit: · URL: · Date: · Track:

Checks that couldn't run (missing tool → fallback used):

## Hard gates
| # | Gate | Pass/Fail | Evidence path |
|---|---|---|---|
| H1 | No dead/fake controls | | evidence/round-{{N}}/functional.md |
| H2 | No placeholder content | | grep output |
| H3 | No fake functionality | | evidence/round-{{N}}/functional.md |
| H4 | No emoji icons | | |
| H5 | 0 serious/critical axe; visible focus; no keyboard traps | | evidence/round-{{N}}/axe.json |
| H6 | AA contrast incl. over images/overlays | | |
| H7 | No overflow at 320/375 | | |
| H8 | No console errors | | evidence/round-{{N}}/console.txt |
| H9 | Empty/loading/error states present | | evidence/round-{{N}}/<screen>__empty__375.png |
| H10 | (critic) originality | n/a here | |
| H11 | All in-scope completeness items exist & work | | completeness section |

## Screenshot index
| Screen | State | 320 | 375 | 768 | 1280 | 1440 | 1920 |
|---|---|---|---|---|---|---|---|

## Functional flows
| Flow | Steps | Expected | Actual | Pass/Fail |
|---|---|---|---|---|

## Keyboard walk-through
| Screen | Tab order OK | Focus visible | Esc/Enter/Space | Focus return | Notes |
|---|---|---|---|---|---|

## Performance
| Page | LCP | CLS | INP/TBT proxy | Notes |
|---|---|---|---|---|

## Completeness (from design/completeness-checklist.md, In-scope rows only)
| Item | Exists | Reachable | Works | Axe clean | Evidence |
|---|---|---|---|---|---|

## Defects
| ID | Severity | Screen/state | Repro steps | Expected | Actual | Evidence |
|---|---|---|---|---|---|---|
