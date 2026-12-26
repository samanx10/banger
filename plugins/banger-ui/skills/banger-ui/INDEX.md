# Banger route index

Start with the user request and the mode in `SKILL.md`. Open only the files in the matching row. A role file is needed only when that role is actually invoked. All paths are relative to this kit root.

| Request | Track | Open when needed |
|---|---|---|
| Copy, spacing, or one component | Quick | `skills/visual-qa-loop.md`; add `skills/ux-writing.md` for copy |
| New or reworked screen in an existing app | Standard | Verified: `skills/ui-director.md`, then its task-specific files. Lean: `rules/LEAN.md` is enough unless a specific design decision needs another skill |
| Vague idea, or the user asks for help writing the brief | Before the track | the "Guided brief" section of `templates/project-brief.md` |
| Dashboard, chart, table or form | Standard (Quick for one field or column) | `skills/data-and-forms.md` |
| Redesign of an existing app, or build from a screenshot, mockup or Figma | Standard; Full for the whole app | `skills/redesign-and-handoff.md` |
| Design system or theme | Standard | `skills/design-system-builder.md` |
| New app, major flow, or full redesign | Full | Verified: `skills/ui-director.md`; Lean: start with `rules/LEAN.md`, then open only the specific skills a decision needs |
| Landing, pricing or marketing page | Full (Quick for hero or copy edits) | `skills/landing-page.md`; Verified and new page: then `skills/ui-director.md` |
| Mobile or touch layout, right-to-left, translation or locale | Quick or Standard | `skills/mobile-and-rtl.md` |
| Animation, transitions, gestures, animated graphics, video or GIFs (including AffectUI, Motion, Anime.js, TweenJS, Lottie, Two.js, Konva, LUME, Remotion, Motion Canvas, Manim and gifenc) | Quick for one effect, Standard for a new feature | `skills/motion-design.md`, then the matching guide |
| Critique a rendered UI | Review | `skills/ruthless-critic.md`; in Lean, report that no visual score was run |
| Usability question | Review | `skills/usability-test.md` in Verified mode |
| Accessibility audit | Review | `skills/accessibility-audit.md` |
| Responsive or visual QA | Review | `skills/visual-qa-loop.md`; in Lean, limit findings to code checks |
| Design review of a pull request, branch or preview | Review | `skills/design-review.md` |
| Missing supporting surfaces | Standard | `skills/product-completeness.md` |
| References or inspiration | Lookup | `skills/taste-engine.md`, then `design-intel/references/INDEX.md` |
| Record the owner's preferences | Optional | `skills/owner-taste.md` |
| Retrospective | Optional | `skills/ui-retro.md` |

Quick means a small existing UI change. Standard means one screen or feature. Full means a new product or multi-screen flow. Choose the lighter track when unclear, then move up if the task grows. Lean and Verified are verification modes, separate from tracks.

For a document, template, reference card, or role, search `CATALOG.md` by topic and open the matching path. The catalog lists every shipped kit file with its purpose. Do not read the catalog front to back. `ui-system-docs/README.md` and `design-intel/references/INDEX.md` offer deeper routes when those areas are needed.
