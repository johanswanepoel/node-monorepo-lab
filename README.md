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
pnpm dev
```

`pnpm dev` starts both app services in watch mode: the orders service at `http://localhost:3000` and the picking service at `http://localhost:3001`.

For local Pub/Sub emulator development, set these environment variables before starting the apps:

```bash
export PUBSUB_EMULATOR_HOST=localhost:8085
export GOOGLE_CLOUD_PROJECT=local-project
pnpm dev
```

The values assume the emulator is running on `localhost:8085` and use `local-project` as the emulator project ID. Pub/Sub topics and subscriptions must also exist in that emulator before messages can be published or consumed.

Add an order to the locally running orders service:

```bash
curl --request POST http://localhost:3000/orders \
  --header 'Content-Type: application/json' \
  --header 'x-correlation-id: local-order-001' \
  --data '{"customerId":"customer-1","items":[{"sku":"sku-1","quantity":2}]}'
```

```bash
pnpm build
pnpm test
```

Implementation begins with a minimal monorepo foundation and will proceed incrementally.
