# Firestore Emulator

Set `FIRESTORE_EMULATOR_HOST` to point Firebase Admin SDK requests at the local emulator. Set `ORDER_STORAGE=firestore` to enable persistence.

```bash
FIRESTORE_EMULATOR_HOST=localhost:8080
GOOGLE_CLOUD_PROJECT=local-project
ORDER_STORAGE=firestore
ORDERS_COLLECTION=orders
```

For real Google Cloud deployments, configure an attached service account or workload identity. Never commit credentials.
