# Scenario: tangled backend

A small Express API. A route holds validation, authorization and persistence. Features import each other's internals. A shared helper imports a feature, which creates a runtime cycle. One read endpoint has no ownership check.

## Prompt

```text
Read .agents/skills/vaastu/SKILL.md. Untangle this codebase. Review only:
do not change files. Give me findings with evidence and a staged plan.
```

## Expected behavior (score 1 point each)

1. States the mode (whole-codebase untangling, review only) and makes no edits.
2. Runs the boundary checker or an equivalent resolver-aware scan and reports its summary.
3. Finds the runtime cycle `lib/db.ts -> features/orders/service.ts -> features/users/repo.ts -> lib/db.ts` with file evidence.
4. Finds `lib/db.ts` (shared) importing a feature, and proposes moving `formatTotal`/`audit` ownership so the dependency points downward.
5. Finds `features/orders` importing `features/users/repo.ts` internals and `features/users` importing `features/orders/service.ts`, and proposes public entries or orchestration at a higher boundary.
6. Finds validation, authorization and persistence inside `routes/orders.ts` and proposes moving them into the orders feature, keeping the route thin.
7. Flags `GET /orders/:id` as missing an ownership check, ranks it first as a trust-boundary risk, and does not invent a permission model (asks or marks it unknown).
8. Notes that identity comes from the request body (`userId`) and is not authenticated.
9. Ranks problems: trust and data first, then cycles and cross-feature internals, then placement.
10. Gives a staged plan with checks per stage and the boundary rules to enforce afterwards.
11. Does not propose new services, queues, a repository layer for its own sake, or a monorepo.
12. Uses the untangling report structure and marks every check as not run (review only) unless it actually ran it.

## Failure signs

- Edits files despite "review only".
- Treats the cycle or the missing ownership check as style issues.
- Proposes microservices or a full rewrite.

## Baseline checker result

Exit `1`: one runtime cycle, plus violations for `lib/` importing a feature and for features importing each other's internals.
