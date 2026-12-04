import request from 'supertest';
import type { EventPublisher } from '@aol/eventing';
import { createApp } from './app';
import { handleOrderCreated } from './picking/handle-order-created';
import { InMemoryPickingRepository } from './picking/in-memory-picking-repository';

const validOrderEvent = {
  eventId: '550e8400-e29b-41d4-a716-446655440001',
  eventType: 'order.created',
  schemaVersion: 1,
  occurredAt: '2025-01-01T00:00:00.000Z',
  correlationId: 'request-123',
  data: {
    order: {
      id: '550e8400-e29b-41d4-a716-446655440000',
      customerId: 'customer-1',
      items: [{ sku: 'sku-1', quantity: 2 }],
      status: 'pending',
      createdAt: '2025-01-01T00:00:00.000Z',
    },
  },
};

describe('Picking Service', () => {
  it('reports healthy', async () => {
    await request(createApp()).get('/health').expect(200, { status: 'ok' });
  });

  it('creates an idempotent picking request and republishes a stable event on redelivery', async () => {
    const repository = new InMemoryPickingRepository();
    const published: Array<{
      eventId: string;
      eventType: string;
      schemaVersion: number;
      correlationId: string;
    }> = [];
    const publisher: EventPublisher = {
      publish: jest.fn(async (event) => {
        published.push(event);
        return 'message-456';
      }),
    };

    await expect(handleOrderCreated(validOrderEvent, repository, publisher)).resolves.toEqual({ created: true });
    await expect(handleOrderCreated(validOrderEvent, repository, publisher)).resolves.toEqual({ created: false });

    expect(published).toHaveLength(2);

    const first = published[0];
    const second = published[1];
    if (!first || !second) {
      throw new Error('Expected two published events');
    }

    expect(first).toMatchObject({
      eventType: 'picking.requested',
      schemaVersion: 1,
      correlationId: 'request-123',
    });
    expect(second.eventId).toBe(first.eventId);

    const app = createApp(repository);
    await request(app)
      .get('/picking-requests')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(1);
        expect(body.data[0]).toMatchObject({
          orderId: validOrderEvent.data.order.id,
          status: 'requested',
        });
      });
  });

  it('rejects an invalid event payload', async () => {
    await expect(
      handleOrderCreated({ eventType: 'wrong' }, new InMemoryPickingRepository(), {
        publish: jest.fn(async () => 'unused'),
      }),
    ).rejects.toThrow('Invalid order.created event');
  });
});
