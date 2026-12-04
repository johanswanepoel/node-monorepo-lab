import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { randomUUID } from 'node:crypto';
import type { CreateOrderInput, Order, OrderRepository } from './order';

export class FirestoreOrderRepository implements OrderRepository {
  constructor(
    private readonly db: Firestore,
    private readonly collectionName = 'orders',
  ) {}

  async create(input: CreateOrderInput): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      id,
      customerId: input.customerId,
      items: input.items.map((item) => ({ ...item })),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    await this.db.collection(this.collectionName).doc(id).create(order);
    return order;
  }

  async findById(id: string): Promise<Order | undefined> {
    const snapshot = await this.db.collection(this.collectionName).doc(id).get();
    return snapshot.exists ? (snapshot.data() as Order) : undefined;
  }

  async list(): Promise<Order[]> {
    const snapshot = await this.db
      .collection(this.collectionName)
      .orderBy('createdAt', 'desc')
      .get();
    return snapshot.docs.map((document) => document.data() as Order);
  }
}
