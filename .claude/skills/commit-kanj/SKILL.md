---
name: commit-kanj
allowed-tools: Bash(git *), Skill(fable:fable-judge)
description: Use this skill whenever the user asks to commit changes — phrases like "commit this", "let's commit", "/commit", "commit and push", or "make a commit for these changes". It reviews the diff, figures out the right version bump and commit message per a semver + package.json convention, and confirms with the user whether to commit only or commit and push. Works in any repo — single-package or monorepo with multiple independently-versioned sub-projects — by detecting the structure from the repo itself rather than assuming fixed project names. Always use this instead of writing an ad-hoc commit message, since it's easy to bump the wrong package, the wrong semver segment, or bump without committing.
---

# Commit

Repos following this convention bump a `package.json` version with every functional commit and use the new version as the commit header. Some repos are a single package; others are monorepos with several independently-versioned sub-projects. This skill detects which situation you're in from the repo itself, then walks through the bump + commit process correctly instead of guessing.

## Step 0: Fable judge (mandatory, every commit)

Before anything else, invoke the `fable:fable-judge` skill on the pending work (staged + unstaged diff, and the claims made about it: what was built, which checks passed). Never skip this, even for a one-line change or when the user says "just commit".

- Show the verdict (VERIFIED / VERIFIED WITH CAVEATS / REFUTED) and its evidence to the user.
- If it is REFUTED or has caveats, use `AskUserQuestion`: **Fix first** (fix, re-run the judge, then continue) or **Commit anyway** (continue unchanged).
- If it is VERIFIED, say so in one line and continue.

## Step 0.5: Detect the project structure

Don't assume a fixed layout — figure it out fresh each time, since this skill may run in different repos:

- Look for a `package.json` (or equivalent — `pyproject.toml`, `Cargo.toml`, etc.) at the repo root. If that's the only one, this is a **single-package repo**: one version, one commit header.
- Look for `package.json` files one level down in subdirectories (`find . -maxdepth 2 -name package.json`, or the equivalent manifest for the language in use). Each directory with its own manifest and its own version number is an independently-versioned **sub-project**.
- If a `CLAUDE.md`, `CONTRIBUTING.md`, or similar repo doc spells out the sub-project layout or commit convention explicitly, prefer that over guessing from the filesystem — it's the source of truth when it exists.
- If the structure is genuinely ambiguous (e.g. multiple manifests but unclear if they're versioned independently), ask the user rather than assuming.

## Step 1: Figure out what changed

Run `git status` and `git diff` (staged and unstaged) to see what's changed. Map the changed files to the sub-project(s) identified in Step 0 — a monorepo commit may touch one sub-project or several; a single-package repo only ever has the one.

If a change is purely non-functional (comments, formatting, whitespace) and the user hasn't asked for a version bump or commit, say so and ask whether they still want one — don't bump automatically per the "no bump for trivial changes" rule.

## Step 2: Classify each logical change

Read through the diff and break it into logical changes (not necessarily one per file — group related edits). For each one, decide its type:

- `fix` — bug fix
- `feat` — new feature / capability
- `refactor` — code restructuring with no behavior change
- `chore` — tooling, deps, maintenance
- `docs` — documentation only
- `test` — tests only
- `perf` — performance improvement

Then decide the overall semver bump for the sub-project, using the highest-impact change present:
- Any breaking change → bump **major** (`X.0.0`)
- Else any `feat` → bump **minor** (`x.Y.0`)
- Else (fix/refactor/chore/docs/test/perf only) → bump **patch** (`x.y.Z`)

## Step 3: Read the current version and compute the new one

Read the `version` field from each affected sub-project's manifest and apply the bump from Step 2. If more than one sub-project changed, do this independently for each — they can end up with different bump types (one might be a `feat` minor bump while another is just a `fix` patch).

## Step 4: Draft the commit message

Format (this is a hard requirement, don't deviate):

```
v<x.y.z>

- fix: <description>
- feat: <description>
- refactor: <description>
```

Leave exactly one blank line after the header: git treats everything before the first blank line as the subject, so without it `git log --oneline` shows the whole message on one line.

One bullet per logical change from Step 2, using `type: description`. Keep descriptions short and specific — describe what changed and why it matters, not just which file was touched.

If more than one sub-project changed, prefer splitting into separate commits (one per sub-project) when practical, each with its own version header. If the user prefers a single combined commit, mention every affected version in the header/body instead, e.g.:

```
sub-project-a v1.5.12, sub-project-b v2.3.0

- fix: <description> (sub-project-a)
- feat: <description> (sub-project-b)
```

## Step 5: Show the draft and confirm before touching anything

Before editing `package.json` or running any git command, show the user:
- The version bump(s) you're proposing and why (which change triggered the bump level)
- The full draft commit message(s)

Let them adjust the message or bump if it doesn't look right — they know the change better than a diff alone can convey.

## Step 6: Ask commit vs. commit and push

Once the message is approved, use the `AskUserQuestion` tool to ask explicitly whether to:
1. **Commit only**
2. **Commit and push**

Present these as selectable options rather than an open-ended question — it's a binary decision with no need for free-form typing. Don't assume push is wanted just because it's an option — sending code to a remote is a bigger action than a local commit.

## Step 7: Execute

1. Bump the version in each affected manifest to match the approved message — never bump without also committing in the same step.
2. Stage the relevant changes and commit with the approved message.
3. If the user chose push, push the current branch after the commit succeeds.
4. Confirm what happened (commit hash, branch, whether it was pushed).

## General reminders

- Version bumps and commits are atomic: never bump a manifest in anticipation of a future commit, and never commit without bumping if that sub-project's code changed.
- Only bump the sub-project(s) that actually changed — don't touch an untouched sub-project's version just because another one in the same repo changed.
- In a monorepo, each sub-project versions independently; there's no shared version number across the repo unless the repo's own docs say otherwise.
- **Ticket branches don't bump.** When the current branch is not `main` and the repo's docs say branches stay unversioned (e.g. a parallel-sessions rule), skip the manifest bump and use the branch name as the commit header instead of `v<x.y.z>`, keeping the same bullet body. The bump happens once on `main`, in the commit that merges the branch, using the highest-impact change across the branch's commits.
- If a repo doesn't follow this bump-per-commit convention at all (no per-package versions, or a CLAUDE.md/CONTRIBUTING.md that says otherwise), don't force it — follow whatever convention that repo actually documents, or ask if none is documented.
