# Architecture

The platform uses independent, deployable services that communicate primarily through explicit, versioned events published to Google Pub/Sub.

## Core principles

- REST is for synchronous commands and queries.
- Pub/Sub is the default for asynchronous workflow communication.
- Event contracts are explicit and include a schema version.
- Consumers must be idempotent and tolerate redelivery.
- Correlation and trace identifiers propagate across service boundaries.
- Firestore stores operational state; BigQuery stores analytical data.

## Suggested stages

1. Monorepo foundation
2. Orders service
3. Pub/Sub integration
4. Picking service
5. Automation orchestrator
6. Simulated adapters
7. Firestore and observability
8. Infrastructure and deployment
