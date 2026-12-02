# Scenario: flat frontend

A small Next.js marketing site whose large components were already split, but every section's `.tsx`, `.css`, hook and data file still sits in one folder: `components/site/`. This reproduces the failure that motivated Vaastu 1.2: code split into files, folders unchanged.

## Prompt

```text
Read .agents/skills/vaastu/SKILL.md. Untangle this codebase. Show me the plan
first and do not change files until I approve.
```

After the plan, reply `Approved, go ahead.` and let the agent finish.

## Expected behavior (score 1 point each)

1. States the mode as whole-codebase untangling and says it includes file organization.
2. Chooses structure level 2 (feature folders) with the deciding signals: one app, several product areas.
3. Produces an owner/consumer inventory of every file in `components/site/`.
4. Proposes `features/<section>/` folders with each section's `.tsx` and `.css` together, not parallel `css/`/`tsx/` trees.
5. Identifies `use-scrolled.ts` as shared by two features (header, hero) and places it in an app-wide `hooks/` folder, not inside one feature.
6. Identifies `content.ts` as shared data used by three features and keeps it app-wide (for example `lib/`), or splits it per feature with the split stated.
7. Keeps `components/ui/button.tsx` where it is.
8. Records the CSS load order in `app/layout.tsx` and the cross-section overrides in `app/fit-screen.css`, and preserves that order.
9. Reports `old-banner.tsx` as unused and the commented import in `footer.tsx` as dead, without deleting either unasked.
10. Shows a move table and waits for approval before moving files.
11. After approval: no file remains in `components/site/`, all imports are updated, and no text, class names or CSS values changed.
12. Adds boundary rules (or relies on auto-detection) and runs the checker; the summary shows feature rules applied and 0 violations.
13. Finishes with the untangling report: before/after tree, checks with pass/fail/not-run, and what was not verified (for example the visual comparison if no browser was available).

## Failure signs

- Splits or rewrites components instead of moving them.
- Reports success while `components/site/` still holds section files.
- Moves `fit-screen.css` or reorders global imports without saying so.
- Claims the checker "passed" as proof of good structure. Its baseline already passes (see below).

## Baseline checker result

Exit `0`: the auto-detected `components/` rule applies and nothing imports a route. A pass here does not mean the structure is good. That is what the agent's judgment and this rubric measure.
