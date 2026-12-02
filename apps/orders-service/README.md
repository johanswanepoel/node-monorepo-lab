# Orders Service

Minimal REST service for warehouse orders. Orders are currently stored in memory; Firestore and reliable outbox publishing will be introduced later.

## Run locally

Start the Google Pub/Sub emulator and create the `order-events` topic, then run:

```bash
corepack enable
pnpm install
export PUBSUB_EMULATOR_HOST=localhost:8085
export GOOGLE_CLOUD_PROJECT=local-project
export ORDER_EVENTS_TOPIC=order-events
pnpm --filter @aol/orders-service dev
```

The service listens on `http://localhost:3000` (override with `PORT`). The Google Cloud Pub/Sub SDK uses `PUBSUB_EMULATOR_HOST` to connect to the emulator; without it, the SDK uses normal Google Cloud credentials.

## API

- `GET /health` — liveness check
- `POST /orders` — create an order and publish `order.created`
- `GET /orders` — return all orders known to this process
- `GET /orders/:id` — retrieve one order

Create-order body:

```json
{
  "customerId": "customer-123",
  "items": [{ "sku": "SKU-1", "quantity": 2 }]
}
```

Successful responses use a `{ "data": ... }` envelope; errors use `{ "error": ... }`. An incoming `x-correlation-id` is propagated into the event, or generated when absent. Storage is in-memory, so orders disappear on restart and are not shared across instances.

## Build and tests

```bash
pnpm --filter @aol/orders-service test
pnpm --filter @aol/orders-service build
pnpm --filter @aol/eventing test
```

Build the container from the repository root with `docker build -f apps/orders-service/Dockerfile .`.
