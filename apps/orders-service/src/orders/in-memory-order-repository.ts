import { randomUUID } from 'node:crypto';
import type { CreateOrderInput, Order, OrderRepository } from './order';

/** In-memory implementation for local development; replace with Firestore later. */
export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<string, Order>();

  async create(input: CreateOrderInput): Promise<Order> {
    const order: Order = {
      id: randomUUID(),
      customerId: input.customerId,
      items: input.items.map((item) => ({ ...item })),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    this.orders.set(order.id, order);
    return order;
  }

  async findById(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async list(): Promise<Order[]> {
    return [...this.orders.values()];
  }
}
