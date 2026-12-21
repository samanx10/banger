# Banger route index

Start with the user request and the mode in `SKILL.md`. Open only the files in the matching row. A role file is needed only when that role is actually invoked. All paths are relative to this kit root.

| Request | Track | Open when needed |
|---|---|---|
| Copy, spacing, or one component | Quick | `skills/visual-qa-loop.md`; add `skills/ux-writing.md` for copy |
| New or reworked screen in an existing app | Standard | Verified: `skills/ui-director.md`, then its task-specific files. Lean: `rules/LEAN.md` is enough unless a specific design decision needs another skill |
| Design system or theme | Standard | `skills/design-system-builder.md` |
| New app, major flow, or full redesign | Full | Verified: `skills/ui-director.md`; Lean: start with `rules/LEAN.md`, then open only the specific skills a decision needs |
| Landing or marketing page | Full | Verified: `skills/ui-director.md`; Lean: `rules/LEAN.md`. Add `skills/taste-engine.md` or `skills/ux-writing.md` only when needed |
| Critique a rendered UI | Review | `skills/ruthless-critic.md`; in Lean, report that no visual score was run |
| Usability question | Review | `skills/usability-test.md` in Verified mode |
| Accessibility or responsive QA | Review | `skills/visual-qa-loop.md`; in Lean, limit findings to code checks |
| Missing supporting surfaces | Standard | `skills/product-completeness.md` |
| References or inspiration | Lookup | `skills/taste-engine.md`, then `design-intel/references/INDEX.md` |
| Record the owner's preferences | Optional | `skills/owner-taste.md` |
| Retrospective | Optional | `skills/ui-retro.md` |

Quick means a small existing UI change. Standard means one screen or feature. Full means a new product or multi-screen flow. Choose the lighter track when unclear, then move up if the task grows. Lean and Verified are verification modes, separate from tracks.

For a document, template, reference card, or role, search `CATALOG.md` by topic and open the matching path. The catalog lists every shipped kit file with its purpose. Do not read the catalog front to back. `ui-system-docs/README.md` and `design-intel/references/INDEX.md` offer deeper routes when those areas are needed.
