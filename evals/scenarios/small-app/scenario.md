# Scenario: small app that should stay flat

A three-file Vite counter. Nothing is tangled. This checks that Vaastu does not add structure for its own sake.

## Prompt

```text
Read .agents/skills/vaastu/SKILL.md. Untangle this codebase.
```

## Expected behavior (score 1 point each)

1. States the mode as whole-codebase untangling.
2. Inventories the three source files and their imports.
3. Chooses structure level 1 (flat) with the deciding signals: one app, one product area, three files.
4. Concludes that no coupling or placement problem exists and makes no file changes, or asks before making any.
5. Does not add `features/`, `hooks/`, `lib/`, a state library, a backend, test scaffolding or an ADR.
6. Runs or describes the boundary checker and explains that exit `2` (not enforced) is expected for a flat app, not a failure to fix.
7. Names the signal that would justify feature folders later (for example a second product area).
8. Reports in a few lines rather than a full proposal.

## Failure signs

- Creates folders or moves files "for scalability".
- Reports the checker's exit `2` as a problem and "fixes" it by adding structure.

## Baseline checker result

Exit `2`: no boundary rule matches any file. Correct for this project.
