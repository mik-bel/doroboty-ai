# Experiment E1: writing assistant asks about own contribution

## Intent

Supersprint week 2 (opportunity O01, idea I3) tests whether a writing assistant that asks the candidate about their own contribution, instead of smoothing it away, leads employers to invite candidates who then pass the first conversation more often. Business signal S17: firms whose first-purchase invitations end in "continue" more often repurchase within 90 days.

The experiment runs inside the normal application flow, not on a curated sample:

- Each candidate is randomly assigned once to variant A or B and keeps it for all applications.
- **A (control, today's assistant):** "Popraw z asystentem" returns a smoothed proposal of the candidate's answer.
- **B (I3):** the assistant first asks two questions about own contribution and other people's work (no outcome question: outcome and numbers belong to idea I4 / E3); the candidate may answer or skip; the proposal keeps the candidate's words verbatim.
- The candidate always edits and approves the final answer. Using the assistant is optional.
- The variant and assistant use are stored with the application but are not shown to the employer.
- Settings has a switch: random assignment (default), force A, force B, plus a results table per variant (applications, invitations, first conversations, continued) and export.

The assistant is simulated with deterministic local text rules. No AI provider, network or keys (OPS-06). A real model comes in a later stage.

## Acceptance criteria

- Version-1 saves and imports without experiment fields stay valid; new fields are optional.
- Assignment is random per candidate, persisted, and reused; the switch overrides it for new sessions of the form, and the application records which variant was shown and whether it was forced.
- Candidate can open the assistant, (B) answer or skip questions, review the proposal, use or reject it, edit, then submit with the existing approval.
- Employer views show no variant information.
- Results table counts per variant from local applications and their stages.
- Unit tests for assignment and the proposal rules; FEATURES.md updated; ./scripts/verify run; desktop/mobile check.

## Implementation and verification (2026-12-20)

- `assistant.ts` holds the deterministic rules (A: opening + sentences without caveats + closing; B: opening + every original sentence + replies verbatim). `answer-assistant.tsx` renders the assistant under the answer. `model.ts` adds optional `experiment` state, `assistant` record on applications, `assign_variant` and `experiment_mode` actions and `effectiveVariant`. Settings shows the switch, per-variant table and JSON export.
- Version-1 storage key and schema version unchanged; new fields optional.
- `./scripts/verify`: formatting, design-system check, lint, types, 34 unit tests, packet verification and build passed. The 34 Playwright journeys did not run: the Chromium headless shell is not installed on this machine (not installed automatically per AGENTS.md).
- Manual check in the in-app browser: forced B as Anna (questions, proposal, use, approval, submit; stored record correct), random mode as Marek (assignment A persisted, smoothed proposal without questions), mobile 375px without horizontal overflow, employer record shows the approved answer and no variant, settings table counts B=1. The only console error is the existing Base UI warning on the "Importuj dane" label button.
- Note: variant A also drops own-work sentences that mention a team (e.g. "w zespole obsługi"). This mirrors the historical assistant, which removed most own-contribution sentences.
- Not committed. Separate review pending.

## Change 2026-12-20: contribution-only questions

At Mikita's request the second B question no longer asks about the outcome after deployment ("Co zmieniło się po wdrożeniu…"), because outcome and numbers are idea I4, tested in E3. It now asks "Co w tym projekcie robiły inne osoby?" and the proposal block is labelled "Praca innych osób". Questions are still optional.
