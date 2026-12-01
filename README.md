# Node Monorepo Lab

A learning-focused, production-oriented Node.js/TypeScript monorepo for an event-driven automation orchestration platform.

## Initial structure

- `apps/` — independently deployable services
- `packages/` — shared libraries used by more than one service
- `docs/` — architecture and engineering documentation
- `.github/` — Copilot, CI/CD, and repository automation configuration

## Technology baseline

- Node.js 22+
- pnpm workspaces
- TypeScript with project references
- Jest testing
- ESLint and Prettier
- Docker-compatible Cloud Run services

## Local development

```bash
corepack enable
pnpm install
pnpm build
pnpm test
```

Implementation begins with a minimal monorepo foundation and will proceed incrementally.
