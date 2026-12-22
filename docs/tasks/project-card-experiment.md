# Experiment E3: project card "punkt wyjścia → zmiana → liczba"

## Intent

Supersprint week 2, opportunity O01, idea I4. E3 checks whether candidates can describe a project as a starting point, the change and a result with a number or observation, which today's applications lack (0 of 45,000 profile descriptions contain a number with a unit), and whether employers reading the card can tell a solution used in real work from a demo.

Decided by Mikita (2026-12-20):

- The card lives in the normal application form, under the answer, and the employer sees it as a separate block at the top of the submission.
- E3 has its own settings switch (off by default, on for everyone). E1 and E3 sessions run separately; E1 rows submitted with the card on are marked.
- The employer gives a verdict per application ("działało w prawdziwej pracy" / "pokaz lub pilotaż" / "nie wiem"). At submission the candidate answers, hidden from the employer, whether the solution is used today. Verdict accuracy is computed against that key.
- To keep E1 and E3 clean, the card does not ask what the candidate did personally (that is idea I3 / E1). Fields: "Jak wyglądała ta praca przed zmianą?", "Co się zmieniło po wdrożeniu?", "Jaki był wynik i po jakim czasie?".

## Acceptance criteria

- Card fields are optional; the form still submits with an empty card. Version-1 saves stay valid (new fields optional).
- The key question is never rendered in employer views.
- Settings: switch, per-card results (applications with card shown, all three fields filled, result with a number, key given, verdicts, correct verdicts) and JSON export; E1 export carries `cardShown`.
- Unit tests for card storage, verdict authorization and number detection; FEATURES.md updated; checks run; browser check of candidate → employer flow.

## Implementation and verification (2026-12-20)

- `card.ts` (fields, labels, digit check), `project-card.tsx` (form and read-only view), model fields `experiment.cardEnabled` and `applications[].card` (all optional), actions `card_enabled` and `card_verdict` (owning employer only), settings section with switch, results and export; E1 export carries `cardShown`.
- `./scripts/verify`: formatting, design-system check, lint, types, 37 unit tests, packet verification and build passed; the 34 Playwright journeys did not run (Chromium headless shell missing, not installed automatically).
- Browser check: card on in settings; Anna filled the card and key and submitted; Karolina (BrightLabs) saw the card above the answer, no key text, saved the verdict; settings table showed 1 card, 3 fields, number, 1 of 1 correct. No horizontal overflow at 375px on settings, employer record and form. Only console error: the existing "Importuj dane" Base UI warning.
- Not committed.

## End-to-end check of E1 + E3 together (2026-12-20, in-app browser, at Mikita's request)

1. Settings: E1 random, E3 card on.
2. Karolina (BrightLabs) published "AI Product Lead — platforma dla M&A" (template description, approval, publish); the job appears in the public list.
3. Anna: random assignment A; typed an answer, assistant A proposal (dropped the team and IT sentences), used it; full card with numbers, key "used"; submitted. Stored: A, not forced, assistant used, proposal used, card complete.
4. Settings switched to "Zawsze B" for Marek (both candidates had drawn A). Marek: B questions shown with the contribution-only wording; replies kept verbatim under "Mój własny wkład" and "Praca innych osób"; only the "change" field of the card, key "demo"; submitted. Stored: B, forced, 2 questions, card partial. Mode set back to random.
5. Karolina: both candidates listed; Marek's card shows "Brak odpowiedzi" for empty fields, no key or variant text; verdict "działało" (deliberately wrong); stages reviewed → invited → first conversation → rejected. Anna: verdict changed "nie wiem" → "działało" (saved), stages through to "Kolejny etap"; screenshot shows card above the answer and the verdict block.
6. After a full page reload: modes persisted; E1 table A 1/1 continued (100%), B 5 apps (4 from earlier manual tests), 1 conversation, 0 continued; E3 table 3 cards, 2 complete, 2 with a number, 2 of 3 verdicts correct. Counts match the stored applications. Both export buttons enabled.
7. Marek's own record shows the card and final status, no verdict and no variant.
   Console: only the existing "Importuj dane" Base UI warning. Not checked in this run: keyboard-only use, mobile for the new job (mobile checked earlier for the same screens), Playwright.
