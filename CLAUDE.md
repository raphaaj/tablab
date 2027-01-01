# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```sh
# Install (pnpm 12)
pnpm install                 # install dependencies

# Test
pnpm test                    # run all tests (Vitest)
pnpm test <path>             # run single test file, e.g. pnpm test tests/parser/parser.test.ts
pnpm run test:coverage       # tests + coverage report

# Type check, lint & format
pnpm run typecheck           # tsc on src + tests (Vitest does not check types)
pnpm run lint                # ESLint (src + tests)
pnpm run lint:fix            # ESLint with auto-fix
pnpm run prettier:check      # check formatting
pnpm run prettier:write      # apply formatting

# Build
pnpm run build               # compile via tsdown → lib/
pnpm run validate:package    # pack, then check with publint and attw (build first)
pnpm run api-docs            # generate TypeDoc API docs → api-docs/

# Release (maintainer only, see docs/releasing.md)
pnpm run release:version <v>  # bump, commit and tag; pushing the tag stages the package on npm
```

## Architecture

Two usage paths, both centered on `Tab`:

**Path 1 — direct API:** instantiate `Tab`, call `writeNote`, `writeParallelNotes`, `writeHeader`, `writeFooter`, `addBlock`, `setSpacing`, then `format(blockLength)`.

**Path 2 — parser pipeline:** `Parser.parseAll(instructions)` → array of `ParsedInstruction` → `parsedInstruction.writeOnTab(tab)` for each → `tab.format(blockLength)`.

### `src/tab/`

- `TabElement` — base class with shared state (`numberOfStrings`, `spacing`, `spacingCharacter`, `sectionDivisionCharacter`) and abstract write methods.
- `TabBlock extends TabElement` — single renderable block; handles column layout, header/footer sections, and `format(blockLength)` output (returns `string[][]`).
- `Tab extends TabElement` — manages an array of `TabBlock`s; delegates all write operations to `currentBlock` (the last block); `addBlock()` creates a new block carrying current tab state.
- `Note` — value object: `(string: number, fret: string)`.

### `src/parser/`

- `Parser` — splits whitespace-separated instruction text. Recognizes two forms:
  - *Method instructions*: `alias(args){ targets }` — alias resolved via `methodInstructionAlias2IdentifierMap`.
  - *Basic instructions*: anything else (parsed as note `string-fret`).
- `ParsedInstruction` — holds parsed data + `instructionWriterProvider`; `writeOnTab(tab)` delegates to the provider.
- `ParsedMethodInstruction` — extends with `alias`, `identifier`, `args[]`, `targets[]`.

### `src/instruction-writer/`

- `BaseInstructionWriterFactory` (abstract) — implements `InstructionWriterProvider`; routes parsed instructions to concrete writers via `methodInstructionIdentifier2InstructionWriterBuilderMap`. Extend this to add custom method instructions.
- `InternalInstructionWriterFactory` — the default factory; wires all built-in method identifiers (`break`, `footer`, `header`, `merge`, `repeat`, `spacing`) to their writers.
- `instruction-writers/` — one class per instruction type (`NoteInstructionWriter`, `MergeInstructionWriter`, `RepeatInstructionWriter`, etc.) plus `BaseInvalidInstructionWriter` for parse/validation failures.
- `write-results/` — `BaseWriteResult` with `success` flag; `SuccessfulWriteResult` / `FailedWriteResult` (carries `failureReasonIdentifier` and `failureMessage`).
- `enums/` — `MethodInstruction` (built-in identifier strings), `InvalidInstructionReason`.

### `src/helpers/`

Stateless utilities: `EnclosuresHelper` (bracket matching), `StringHelper` (number detection, index search), `NumberHelper` (integer vs decimal classification).

## Build output

tsdown (`tsdown.config.ts`) bundles `src/index.ts` into `lib/` as ESM only, compiled to ES2022:

- `index.es.mjs`: the package entry point.
- `index.es.min.mjs`: minified bundle for browsers and CDNs, also exported as `tablab/lib/index.es.min.mjs`.
- `index.d.ts`: type declarations shared by both bundles.

Re-export types from `src/index.ts` with the `type` modifier; the build fails without it. tsdown is pinned to an exact version and its updates are never merged automatically. See `docs/adr/0001-ship-esm-only.md` for why there is no CommonJS, UMD, or IIFE output.

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues for `raphaaj/tablab`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical triage roles use their default label names. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
