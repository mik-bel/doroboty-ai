# GUI — DoRoboty.ai v3

The required visual direction for new and changed screens is **DoRoboty v3**. The project instructions are [docs/design-system/V3.md](docs/design-system/V3.md). Read them before UI work. Poster People, the earlier direction, is kept only as history and as a source of component anatomy.

## Read first

1. [V3.md](docs/design-system/V3.md): palette, type, glass surfaces, the still ring, motion limits, content rules and open items.
2. For component structure and APIs (cards, record sheets, process timeline, filters, URL and focus rules) the older guides still apply, minus their colours, fonts and illustrations: [IMPLEMENTATION](docs/design-system/IMPLEMENTATION.md), [HOST-COMPONENTS](docs/design-system/HOST-COMPONENTS.md), [RECORDS](docs/design-system/RECORDS.md), [VERIFICATION](docs/design-system/VERIFICATION.md). If they disagree with V3.md, V3.md wins.

## Implement in this app

- Preserve the requested scope, React/TypeScript/Vite, hash routes, Base UI's `render` composition, Zod/local data operations and current application workflows.
- Use Inter Tight for interface and headlines (weight 300 for headlines) and Instrument Serif italic for one accent phrase per headline and for the logo. Colours are the v3 tokens: pale wash background, ink, violet action, glass surfaces with a soft violet edge.
- Change tokens and existing primitives together (tokens.css, src/app/globals.css, src/app/v3.css). Do not paste a global reset into React, substitute example data for product state, or create a parallel button/card library.
- Keep motion to a minimum: no animated decoration, no card tilt. Respect `prefers-reduced-motion`.
- Never show Match Score as a probability or explain how it is computed. Keep the concept-demo and Match Score lines in the footer.
- Compare desktop and 390px; test long content, missing salary, keyboard focus, selection, dialogs and recovery. Run ./scripts/verify and report actual checks.

`npm run design-system:check` verifies only the old Poster People kit and does not cover v3 screens.
