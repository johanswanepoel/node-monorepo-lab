import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import type { OrderRepository } from './order';
import { InMemoryOrderRepository } from './in-memory-order-repository';
import { FirestoreOrderRepository } from './firestore-order-repository';

export function createOrderRepository(): OrderRepository {
  if (process.env.ORDER_STORAGE !== 'firestore') {
    return new InMemoryOrderRepository();
  }

  if (!getApps().length) {
    const credentialJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
    initializeApp(
      credentialJson
        ? { credential: cert(JSON.parse(credentialJson) as object) }
        : undefined,
    );
  }

  return new FirestoreOrderRepository(
    getFirestore(),
    process.env.ORDERS_COLLECTION?.trim() || 'orders',
  );
}
