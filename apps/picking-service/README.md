# Picking Service

The Picking Service consumes `order.created` events from a Google Cloud Pub/Sub pull subscription, creates one picking request per order, and publishes `picking.requested` to a Pub/Sub topic.

## Run with the Pub/Sub emulator

Start the Pub/Sub emulator and create the topic `order-events`, the subscription `order-created-picking` attached to that topic, and the `picking-events` topic. Then run:

```bash
corepack enable
pnpm install
export PUBSUB_EMULATOR_HOST=localhost:8085
export GOOGLE_CLOUD_PROJECT=local-project
export ORDER_CREATED_SUBSCRIPTION=order-created-picking
export PICKING_EVENTS_TOPIC=picking-events
pnpm --filter @aol/picking-service dev
```

The service listens on `http://localhost:3001`. It uses in-memory storage, so picking requests are lost on restart. In production, configure a Pub/Sub dead-letter policy on the subscription so repeated failures are isolated instead of retried indefinitely.

## API

- `GET /health`
- `GET /picking-requests`
- `GET /picking-requests/:id`

Processing is at-least-once. A redelivered `order.created` reuses the picking request ID as the `picking.requested` event ID. Downstream consumers should deduplicate by event ID. Persistent storage and an outbox are needed for stronger delivery guarantees.
