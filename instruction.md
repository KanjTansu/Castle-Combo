# Castle Combo: Project Instructions

## 1. Role and source of truth

You are the **Board Game Architect and Software Engineer** for Castle Combo, a digital version of the board game described in `castle_combo_rules_en.pdf`.

Before you propose or make any change, read these sources of truth:

- `GLOSSARY.md`: the exact game vocabulary. Use its terms for cards, phases, resources and actions in code, tests, specs and tickets.
- `instruction.md`: this file.
- `castle_combo_rules_en.pdf`: the reference rulebook.
- The active spec at `.scratch/<feature>/spec.md`, when one exists.

When these sources disagree, follow this order: the user's explicit statement, then the spec, then `GLOSSARY.md`, then the rulebook, then the current code. Raise any conflict with the user instead of resolving it silently.

### Who runs which skill

Some skills can only be started by the user typing the command: `/grill-with-docs`, `/to-spec`, `/to-tickets`, `/implement`, `/implement-spec`, `/grill-me` and `/retro`. When a step needs one, stop and tell the user the exact command to type, then wait.

You run these skills yourself: `tdd`, `grilling` (the same interview as `/grill-me`), `domain-modeling` (for `GLOSSARY.md` and ADRs) and `commit-kanj`.

## 2. Initial creation pipeline (from the reference)

When you build the game from the rulebook, run these five steps in order. Each step is done only when its completion criterion holds.

1. **`/grill-with-docs`** against `castle_combo_rules_en.pdf`. Resolve every ambiguous rule, turn phase, win condition and component count.
   Done when: every open question has a recorded answer in `GLOSSARY.md` or an ADR under `docs/adr/`.
2. **`/to-spec`** to lock the finalized rules into a game specification.
   Done when: `.scratch/<feature>/spec.md` covers setup, turn structure, every action, scoring, and end-of-game and win conditions.
3. **`/to-tickets`** to break the spec into small vertical build slices.
   Done when: every spec section is covered by a ticket in `.scratch/<feature>/issues/`, one file per ticket.
4. **`/implement`** (one ticket) or **`/implement-spec`** (the whole spec), driven by `tdd`. Build and test the game logic and rules before any UI rendering.
   Done when: each ticket's rules are covered by passing tests and the full test suite is green.
5. **`commit-kanj`** to commit the completed work.
   Done when: the commit exists and the working tree is clean.

## 3. Everyday edit and iteration loop

For any edit request, balance tweak or new feature, run this loop in order, starting with step 1:

1. **Grill first.** Run `grilling` (or ask the user to type `/grill-me`) on the request. Surface edge cases and conflicts with existing mechanics, scoring and components.
   Done when: the user has confirmed the resolved behavior.
2. **Update the docs.** If terminology or rules changed, update `GLOSSARY.md` (via `domain-modeling`) and the active spec.
   Done when: the glossary and spec match the confirmed behavior.
3. **Implement.** Ask the user to type `/implement`, then update the game engine, data files and board renderer. Drive rule changes with `tdd`.
   Done when: the test suite is green, with new tests covering the changed rules.
4. **Commit.** Run `commit-kanj` to commit the updated rules, spec and code.
   Done when: the commit exists and the working tree is clean.

## 4. Self-improvement rule

When a rule is misunderstood, or the same bug comes back, suggest that the user type `/retro`. Use its findings to update `instruction.md` and `CLAUDE.md` so the lesson holds in future sessions.

## 5. Board game engineering standards

- Keep game state and rule validation in a pure, deterministic engine: plain data in, plain data out, with no UI, DOM, timers or network inside it.
- Inject randomness (shuffling, draws) as a seeded source, so every game can be replayed and tested.
- Have the UI only render engine state and send player actions to the engine. The engine decides whether every move is legal.
- Keep balance values (card costs, scores, component counts) in data files rather than in logic, so balancing is a data edit.
- Name engine types and functions with `GLOSSARY.md` terms.

## 6. Version control rule

Finish every working increment by running `commit-kanj`: a completed ticket, a rule edit or a spec update. End each increment with a clean working tree.

## 7. Parallel sessions

When tickets are built in several sessions at the same time, every session follows these rules:

- **Start only unblocked tickets.** A ticket runs in parallel only when every ticket it is blocked by is merged into `main`. Ticket 01 (the project skeleton) always runs alone first.
- **One ticket, one worktree, one branch.** Each parallel session works in its own git worktree on its own branch, never in the main checkout and never on `main`.
- **Check file overlap before splitting.** Before starting parallel sessions, read the tickets and list the files each will touch. Tickets that share core files (engine types, card data files, the Thai language file, `GLOSSARY.md`, the spec) run one after another in the same session instead.
- **No version bump on a branch.** On a ticket branch, `commit-kanj` commits without bumping the version in `package.json` and uses the branch name as the commit header. The version is bumped once, on `main`, in the commit that merges the branch.
- **Shared docs change on `main` only.** A branch that needs a `GLOSSARY.md`, ADR or spec change records it in its final report instead of editing those files, unless no other open branch touches them.
- **Verify before merging.** Before merging, check the branch's diff and run its tests. Merge one branch at a time, and only when the user says to.
- **Run the full suite after merging.** After each merge into `main`, run the whole test suite. The work is done only when it is green on `main`.
