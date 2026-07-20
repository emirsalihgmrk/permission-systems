# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An interactive, frontend-only teaching tool for **RBAC** and **ABAC** authorization models. The user edits rules on the left; the "stage" boxes (Document / Project) on the right lock or unlock instantly, and a console at the bottom transpiles the current state into live pseudo-policy code. No backend, no database — all state lives in the browser (Zustand).

**The codebase is bilingual by convention:** code identifiers are English, but comments, UI copy, and `description` strings are Turkish. Match this when editing — keep user-facing text and comments in Turkish.

## Commands

```bash
npm run dev       # Vite dev server → http://localhost:5173
npm run build     # tsc -b (typecheck) then vite build
npm run lint      # oxlint
npm run test:run  # Vitest once (CI); `npm test` for watch mode
npm run preview   # serve the production build
```

Tests are pure-logic only (Vitest, `environment: 'node'`, no DOM/RTL): `evaluate()` scenarios, the condition engine, and the URL share round-trip. Run a single file with `npx vitest run src/lib/conditions.test.ts`.

**oxlint's native binary is an optional dependency and npm sometimes prunes it** (npm/cli#4828) when other packages are installed, breaking `npm run lint` with "Cannot find native binding". Fix: `npm install --no-save @oxlint/binding-win32-x64-msvc@<oxlint-version>`.

## Architecture

Two independent authorization models rendered as tabs (`App.tsx` → `TabBar` → `RbacTab` | `AbacTab`). Both tabs share the same stage components but feed them from different sources.

**Stores are the single source of truth; components never compute decisions themselves.**

- `stores/rbacStore.ts` — the permission matrix (`Role × ResourceKind × Action → boolean`) plus the active role. Uses Zustand + immer. `RbacTab` reads the matrix via selector; a resource is readable/writable/deletable iff its matrix cell is `true`.
- `stores/abacStore.ts` — holds the `AbacContext` (hour, IP location, ownership) **and the editable `rules` array** (seeded from `DEFAULT_RULES`), and exports the **pure** `evaluate(action, ctx, rules = DEFAULT_RULES)` function. `AbacTab`/`PolicyLog` read `rules` from the store and pass them in, so the user's edited rule set flows through the same engine.

**Rules are data, not functions.** Each `Rule` carries a serializable `Condition[]` (all AND-ed; empty = always matches) instead of a `when` predicate — this is what makes the rule editor and URL sharing possible. Condition evaluation lives in `lib/conditions.ts` (`matchesRule`, `matchesCondition`, `workingHours`, `describeConditions`). When adding a condition attribute, extend `ConditionAttr` in `types.ts` and the `switch` in both `matchesCondition` and `describeCondition`.

**`evaluate()` decision flow** (mirrors real engines like XACML): filter rules to the requested action, then **deny-override** (any matching `deny` → denied) followed by **default-deny** (no matching rule → denied with effect `'none'`). Keep this ordering intact — the UI and code panel visualize each stage, and the `'none'` effect is rendered distinctly ("no rule matched" amber, vs. red for explicit deny).

**URL-shareable state:** `lib/shareState.ts` serializes both stores (RBAC matrix + role, ABAC ctx + rules) into a base64url URL hash. `main.tsx` calls `hydrateFromHash()` before render; `ShareButton` writes the hash and copies the link. Both stores expose a `setAll()` action used only for hydration.

**`ResourceBox` (shared) is model-agnostic.** It knows nothing about tabs or which model is active — it only receives `canRead / canWrite / canDelete / lockReasons` props. This is what lets both models drive the same stage. When adding stage behavior, keep the decision logic in the tab/store and pass results down as plain props.

**Deriving pseudo-code:** `lib/policyText.ts` turns store state into a plain code **string** (`rbacCode()` reads the matrix; `abacCode()` renders the context + per-action `evaluate()` trace). `CodePanel` highlights it with **Shiki**: a custom TextMate grammar (`lib/policyGrammar.ts`) scopes decision tokens (`allow`/`deny`/`∅`), and a custom theme (`lib/policyTheme.ts`) maps those scopes to the semantic palette — so the "colors carry meaning" rule survives real tokenization. Shiki is loaded via a dynamic-imported singleton (`lib/highlighter.ts`) so it code-splits out of the main bundle; `CodePanel` shows a plain-text fallback until it resolves.

**Two boxes, one context, different attribute:** In ABAC, `AbacTab` reuses the same `ctx` for both boxes but overrides `isOwner: false` for Project — demonstrating that a single attribute changes the outcome. In RBAC, the initial matrix is deliberately asymmetric (e.g. Editor can write Document but not Project; Viewer can't see Project) so the same role behaves differently per resource. Preserve these asymmetries when changing seed data — they are the pedagogical point.

## Color convention (semantic, not decorative)

Green = `allow`, rose = `deny`, amber = "no rule matched". Structural accents (tab selection, focus) use indigo and must stay visually separate from decision colors so the two never blur together.

## Conventions

- Adding a `Role`, `ResourceKind`, or `Action` starts in `types.ts` (the `ROLES` / `RESOURCES` / `ACTIONS` arrays and the `PermissionMatrix` type drive everything downstream). Update the seed matrix in `rbacStore.ts` accordingly.
- Tailwind CSS 4 via `@tailwindcss/vite` (no `tailwind.config.js`); custom tokens like `bg-panel`, `text-allow`, `ring-line` are defined in `src/index.css`.
- Animations use Framer Motion; `App.tsx` wraps everything in `<MotionConfig reducedMotion="user">`, so respect reduced-motion.
- oxlint enforces `react/rules-of-hooks` (error) and `react/only-export-components` (warn) — note that stores intentionally co-locate the `evaluate` function and hook exports.