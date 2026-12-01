# Orders Service

Minimal REST service for creating and retrieving warehouse orders. The current repository is in-memory and is intended for local development; persistence will be introduced in a later stage.

## Run locally

From the repository root:

```bash
pnpm install
pnpm --filter @aol/orders-service dev
```

The service listens on `http://localhost:3000` (override with `PORT`).

## API

- `GET /health` — liveness check
- `POST /orders` — create an order
- `GET /orders` — return all orders known to this process
- `GET /orders/:id` — retrieve one order

Create-order body:

```json
{
  "customerId": "customer-123",
  "items": [{ "sku": "SKU-1", "quantity": 2 }]
}
```

All responses use a `{ "data": ... }` success envelope or an `{ "error": ... }` error envelope. Because storage is in-memory, orders disappear on restart and are not shared across instances.

## Test and build

```bash
pnpm --filter @aol/orders-service test
pnpm --filter @aol/orders-service build
```

Build the container from the repository root with `docker build -f apps/orders-service/Dockerfile .`.
