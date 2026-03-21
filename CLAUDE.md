# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A CLI tool to preview JSONL files with a beautiful web interface. Built with Bun (runtime + server + compiler), React 19, Tailwind CSS 4, and Vite+ (linting, formatting, testing, git hooks).

## Development Commands

### Building

```bash
pnpm run build         # Compile standalone binary via Bun.build (dist/preview)
```

The build uses `build.ts` which calls `Bun.build()` with `compile: { outfile: "./dist/preview" }` to produce a standalone executable.

### Quality

```bash
pnpm run check         # vp check --fix (format + lint + type check, auto-fix)
pnpm run lint          # vp lint --fix (Oxlint with type-aware rules)
pnpm run fmt           # vp fmt (Oxfmt formatter)
pnpm run test          # vp test (Vitest)
```

Use `vp` commands directly or via `pnpm run`. `vp check --fix` is the primary quality gate.

### Development

```bash
pnpm run dev           # Run dev server with HMR (bun run src/index.ts example.jsonl --dev)
pnpm run preview       # Run the CLI tool (bun run src/index.ts)
```

### Releasing

```bash
pnpm run release       # Interactive release using release-it with conventional changelog
```

Release configuration follows Angular conventional commits. Changelog is auto-generated in CHANGELOG.md.

### Dependencies

```bash
pnpm run up            # Update dependencies to latest major versions using taze
```

## Code Quality Configuration

### Vite+ (vite.config.ts)

- **Formatter**: Oxfmt with import sorting, package.json sorting, Tailwind class sorting
- **Linter**: Oxlint with type-aware rules and type checking enabled
- **Testing**: Vitest
- **Git hooks**: Pre-commit runs `vp check --fix` on staged files

## Metadata Comment Standard

**IMPORTANT: Every new TypeScript or JavaScript file MUST start with an `agent-frontmatter` block.** This is a mandatory requirement for all code files in the project.

All TypeScript and JavaScript entry points should start with the sentinel-wrapped metadata block so agents and scripts can identify file purpose:

```ts
/* agent-frontmatter:start
AGENT: Agent runtime handler
PURPOSE: Route incoming messages through the agent class pipeline
USAGE: Import and mount inside the chosen template handler
EXPORTS: createAgentHandler
FEATURES:
  - Validates config
  - Streams token events
  - Dispatches tool executions
SEARCHABLE: agent handler, pipeline, runtime
agent-frontmatter:end */
```

Keep field names and ordering consistent across files. Expand `FEATURES` or `EXPORTS` only when relevant.

## Project Structure

- `src/` - Source TypeScript files
  - `index.ts` - CLI entry point (Bun server with API routes)
  - `frontend.tsx` / `app.tsx` - React frontend
  - `parser.ts` - JSONL parsing logic
  - `components/` - React components (shadcn-based UI)
- `build.ts` - Bun compile build script
- `dist/` - Build output (generated, not committed)

## Build System

Uses `Bun.build()` with compile mode (configured in `build.ts`):

- Compiles to standalone executable (`dist/preview`)
- Bundles React frontend via Bun's route-based HTML bundling
- Uses `bun-plugin-tailwind` for CSS processing

## CI/CD

GitHub Actions workflows:

- **Lint**: Runs on push/PR to main, executes `pnpm run check`
- **Test**: Runs on push/PR to main across Ubuntu/Windows/macOS, executes build + test

## Git Workflow

- Main branch: `main`
- Pre-commit hook: Runs `vp check --fix` on staged files (configured in vite.config.ts `staged` section)
- Commit message format: Conventional commits (Angular preset) for release automation
