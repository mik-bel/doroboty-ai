@AGENTS.md

Start with npm ci and npm run dev. Do not infer work from historical course material. Keep durable task notes in docs/tasks and review the actual diff before claiming completion.

## UI work follows the DoRoboty v3 design system

Read [docs/design-system/V3.md](docs/design-system/V3.md) first. It is the current visual direction for new and changed screens: pale wash background, colour in one form (the still ring), Inter Tight with one Instrument Serif italic phrase per headline, glass cards, soft violet shadows. It also holds the content rules and the list of open items.

Poster People, the earlier direction, is history. The kit in docs/design-system/agent-kit and the guides beside it ([README](docs/design-system/README.md), [IMPLEMENTATION](docs/design-system/IMPLEMENTATION.md), [HOST-COMPONENTS](docs/design-system/HOST-COMPONENTS.md), [VERIFICATION](docs/design-system/VERIFICATION.md)) still describe useful component anatomy and APIs. Reuse their structure; do not reuse their pink, Geist Serif or illustrations. If they disagree with V3.md, V3.md wins.

Adapt v3 into existing React features, Base UI `render` components and the host tokens (tokens.css, src/app/globals.css, src/app/v3.css); preserve hash routing, Zod, persona data, localStorage and application/employer workflows. Scope visual changes to the requested task. Do not animate the ring or add card tilt. Never show Match Score as a probability or reveal how it is computed.

The app runs with npm run dev at port 3001. `npm run design-system:check` only verifies the old kit. Keep docs/design-system/agent-kit immutable. Validate new UI at desktop and 390px widths and with keyboard/state checks, run ./scripts/verify, update FEATURES.md for actual behavior changes and report actual evidence.
