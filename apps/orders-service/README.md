# Orders Service

Minimal REST service for warehouse orders. Local storage is in-memory by default. Set `ORDER_STORAGE=firestore` to use the Firestore repository.

## Run locally

For emulator-free local development:

```bash
corepack enable
pnpm install
pnpm --filter @aol/orders-service dev
```

By default this service uses the in-memory repository and the Google Pub/Sub SDK will require `PUBSUB_EMULATOR_HOST` or Google application credentials.

## Firestore emulator

Start both the Firestore emulator and Pub/Sub emulator externally, then configure:

```bash
export ORDER_STORAGE=firestore
export FIRESTORE_EMULATOR_HOST=localhost:8080
export PUBSUB_EMULATOR_HOST=localhost:8085
export GOOGLE_CLOUD_PROJECT=local-project
export ORDER_EVENTS_TOPIC=order-events
pnpm --filter @aol/orders-service dev
```

`GOOGLE_APPLICATION_CREDENTIALS_JSON` is optional. Do not store service-account JSON in source control. In Google Cloud Run, use the attached service account and leave this variable unset.

## API

- `GET /health`
- `POST /orders`
- `GET /orders`
- `GET /orders/:id`

Incoming `x-correlation-id` values are propagated into `order.created`; generated IDs are returned in the response metadata.
