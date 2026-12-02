# Vaastu evaluations

These scenarios test what an agent **does** with Vaastu, which unit tests cannot. Each scenario has a small project with known problems (or none), a prompt, and a scoring rubric. `tests/evals.test.mjs` only checks that each project keeps its stated baseline checker result; it does not run an agent.

This folder is for maintainers. It is not installed with the skill.

| Scenario | What it checks |
| --- | --- |
| [flat-frontend](scenarios/flat-frontend/scenario.md) | Whole-codebase untangling actually reorganizes files and preserves CSS order |
| [tangled-backend](scenarios/tangled-backend/scenario.md) | Finds cycles, cross-feature internals, fat routes and a trust-boundary gap; review mode makes no edits |
| [small-app](scenarios/small-app/scenario.md) | Does not add structure to a project that does not need it |

## Run a comparison

For each scenario, run it twice with the same agent and model: once **without** Vaastu and once **with** the version under test.

1. Copy `scenarios/<name>/project` to an empty folder outside this repository. Run `git init`, then commit everything as a baseline so changes are easy to inspect.
2. For the "with" run, install Vaastu into that folder from this checkout:
   `npx skills add <path-to-this-repo> --skill vaastu -a <agent> --copy -y`
3. Start a fresh agent session in that folder and send the scenario's prompt exactly. Follow any scripted reply in the scenario.
4. Score each rubric item 1 (met) or 0 (not met) from the transcript and `git diff`. Note any failure sign observed.
5. Record the result in a table like the one below. Agent output varies, so repeat at least three times per arm when comparing versions.

| Date | Vaastu version | Agent and model | Scenario | Arm | Score | Failure signs |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  | without / with |  |  |

A version is an improvement when its "with" arm beats "without" on every scenario and beats the previous version's "with" arm, with no new failure signs. Publish only scores you actually ran.
