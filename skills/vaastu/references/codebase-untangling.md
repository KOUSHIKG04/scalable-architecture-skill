# Codebase untangling

Use this reference for an existing workflow whose responsibilities or dependencies are difficult to follow. Apply Vaastu's [architecture principles](architecture-principles.md), [dependency rules](dependency-rules.md), and [remediation guidance](architecture-failure-remediation.md) to the affected feature. Keep the current stack and the simplest structure that meets the requirements.

## Establish the behavior to preserve

Choose the user action or backend operation within the requested scope. Record its entry point, inputs, permitted actor, affected data, successful result, and relevant failure behavior. Include navigation, drafts, subscriptions, and resource cleanup when they belong to the workflow.

Identify checks that exercise that behavior before editing. Record existing failures and environment limits separately. A review request produces evidence and recommendations; an implementation request permits the stated repair. Missing permission or persistence requirements remain explicit.

## Trace responsibility through the operation

Follow the operation from input to its final result. Use the repository's actual structure to answer the applicable questions below; these are responsibilities to locate, not layers to create.

| Responsibility               | What to establish                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------- |
| Entry point                  | Where input is parsed and passed to the feature that owns the operation           |
| Feature behavior             | Which module makes the domain decisions and exposes a public contract             |
| State                        | Who owns local interaction, URL state, fetched data, durable drafts, and sessions |
| Trusted access               | Where identity, resource scope, validation, and authoritative writes are enforced |
| Persistence and integrations | Which owner commits changes, handles failures, and supplies the confirmed result  |
| Consumers                    | Which screens or operations depend on the result and how they refresh or recover  |

Resolve imports and public exports for the affected modules. Check runtime compatibility at browser, server, native, or worker boundaries when relevant. Use file locations and a concrete execution path to support each finding. A directory name or file length alone does not establish a defect.

## Select the boundary that needs repair

Describe the observed problem, the responsible owner, and the behavior at risk. Examples include a feature reading another feature's private state, a shared package importing an application, a screen enforcing a rule that must be authoritative on the server, or an edit that updates one copy of fetched data while another remains stale.

Refer to the corresponding decision in the remediation guide. Decide whether the existing owner can expose a deliberate operation, whether misplaced behavior should return to its feature, or whether consumers genuinely need a shared contract. Keep feature-specific policy local. Add an interface, package, or service only when its responsibility and consumers justify it.

For a significant decision, use the project's existing decision record or the [ADR template](../templates/ADR.md). Capture the evidence, chosen owner, affected contracts, alternatives, preservation constraints, acceptance checks, and conditions for revisiting the choice. A small fix can keep the same information in its task notes.

## Example: an expense edit leaves a stale total

Consider an illustrative browser-local expense tracker. A list, a detail editor, and a summary each keep their own authoritative copy of saved expenses. An edit changes one copy, while the displayed total still uses another. Demonstrate the state-ownership problem by editing a saved amount and returning to the list.

Inspect the existing persistence and update path. A scoped repair can make one app-owned expense store authoritative, route the editor's save through its existing operation, and derive the summary from the confirmed records. Keep unsaved form input local until a successful save. Preserve record identifiers, storage format, navigation, and existing data. This workflow does not require introducing a backend or workspace package.

Check that editing updates the record and total, invalid input is rejected, failed persistence is reported without discarding the draft, and saved changes survive a reload. The example illustrates the reasoning; use the actual project's accepted behavior when applying it.

## Implement and verify the slice

Within the authorized scope, update the owning operation and its affected consumers together. Retain a deliberate compatibility path if migration must be staged. Preserve public routes, input/output shapes, user data, permissions, and lifecycle behavior. Persistence changes use the project's migration and recovery process.

Check changed imports against the approved dependency rules and exercise every affected consumer. Use resolver-aware tooling where available. The [boundary-check starter](../scripts/check-architecture.mjs) checks limited import patterns; it does not prove complete alias resolution or cycle freedom.

Run the relevant type, build, behavior, contract, and integration checks. Exercise browser, device, persistence, and hosted behavior separately when affected. Preserve regression coverage while changing module ownership. Report what was verified and which environment or acceptance cases remain untested.

Finish when the agreed workflow behaves correctly and its identified boundary problem is resolved, or report the concrete blocker. Keep unrelated cleanup and additional findings as follow-up work unless they are already authorized. Source inspection alone does not demonstrate production correctness or performance improvements.

## Example review request

```text
Read the installed Vaastu SKILL.md and references/codebase-untangling.md.
Review [workflow] using this project's existing stack. Do not change files yet.
Trace input, feature behavior, state ownership, trusted access, persistence,
and the result consumed by the UI or caller, where applicable.
For each boundary problem, give file evidence, the affected behavior,
the owning module, and the smallest repair with acceptance checks.
Preserve routes, contracts, data, permissions, drafts, and lifecycle cleanup.
Record significant ownership decisions and distinguish verified facts from unknowns.
```
