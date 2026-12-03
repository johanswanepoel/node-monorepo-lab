import { randomUUID } from 'node:crypto';
import type { PickingRepository, PickingRequest } from './picking';

export class InMemoryPickingRepository implements PickingRepository {
  private readonly requests = new Map<string, PickingRequest>();

  async createForOrder(input: {
    orderId: string;
    items: Array<{ sku: string; quantity: number }>;
    correlationId: string;
  }): Promise<PickingRequest> {
    const existing = await this.findByOrderId(input.orderId);
    if (existing) return existing;

    const request: PickingRequest = {
      id: randomUUID(),
      orderId: input.orderId,
      items: input.items.map((item) => ({ ...item })),
      status: 'requested',
      correlationId: input.correlationId,
      createdAt: new Date().toISOString(),
    };
    this.requests.set(request.id, request);
    return request;
  }

  async findById(id: string): Promise<PickingRequest | undefined> {
    return [...this.requests.values()].find((request) => request.id === id);
  }

  async findByOrderId(orderId: string): Promise<PickingRequest | undefined> {
    return [...this.requests.values()].find((request) => request.orderId === orderId);
  }

  async list(): Promise<PickingRequest[]> {
    return [...this.requests.values()];
  }
}
