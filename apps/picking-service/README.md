# Picking Service

The Picking Service consumes `order.created` events, creates an idempotent picking request for the order, and publishes `picking.requested`.

## Run

```bash
pnpm install
pnpm --filter @aol/picking-service dev
```

It listens on `http://localhost:3001` by default.

## API

- `GET /health`
- `GET /picking-requests`
- `GET /picking-requests/:id`

The in-memory repository prevents duplicate creation for an order while processing redelivered events. Pub/Sub subscription wiring is the next infrastructure step.
