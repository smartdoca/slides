# Doca integration work

## Decide editor ownership before editing

When working on Doca integration, before implementing any editor feature, fix, refactor, interaction or style change,
trace the behavior from the Doca caller through the installed package's public
API to its implementation. Check the current version, README, exports and tests.
State the owning repository for each behavior and the evidence for that choice
in the plan or work update **before editing**. Record it in the integration spec or PR.
If ownership is unclear, investigate first. Revisit the decision when scope changes.

- **Editor package** owns behavior that should work the same in a standalone
  editor. This includes its model, commands, selection, undo, input, paste,
  native dialogs, toolbar spacing, typography, layout and format conversion.
- **Doca** owns user identity, authorization, business rules, resource access,
  storage and transport, routing, host chrome and surrounding page layout.
- **Both** is appropriate when the package supplies a reusable capability and
  Doca wires product policy or content through a public contract. List each
  side's responsibility, the API or event between them and checks on both sides.

Reproduce in isolation where possible. If a public capability is missing, design
it in the owning package. Do not duplicate package logic in Doca, reach through
private DOM or CSS selectors, simulate toolbar clicks or patch page globals to
implement package behavior. Do not import host business logic into the package.
For a move, verify existing behavior and compare the same UI states before and
after, including spacing, alignment, focus, shortcuts and narrow layouts. Record
intentional changes and untested paths. This decision does not grant approval for
compatibility changes.
