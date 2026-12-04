import request from 'supertest';
import type { EventPublisher } from '@aol/eventing';
import { createApp } from './app';
import { InMemoryOrderRepository } from './orders/in-memory-order-repository';

describe('Orders API', () => {
  const repository = new InMemoryOrderRepository();
  const publishedEvents: Array<{
    eventType: string;
    schemaVersion: number;
    [key: string]: unknown;
  }> = [];
  const publisher: EventPublisher = {
    publish: jest.fn(async (event) => {
      publishedEvents.push(event);
      return 'message-123';
    }),
  };
  const app = createApp({ repository, publisher });

  it('reports healthy', async () => {
    await request(app).get('/health').expect(200, { status: 'ok' });
  });

  it('creates an order, gets it by ID, lists it, and publishes order.created', async () => {
    const created = await request(app)
      .post('/orders')
      .set('x-correlation-id', 'request-123')
      .send({ customerId: 'customer-1', items: [{ sku: 'sku-1', quantity: 2 }] })
      .expect(201);

    expect(created.body.data).toMatchObject({
      customerId: 'customer-1',
      items: [{ sku: 'sku-1', quantity: 2 }],
      status: 'pending',
    });
    expect(created.body.meta).toMatchObject({
      correlationId: 'request-123',
      eventMessageId: 'message-123',
    });
    expect(publishedEvents.at(-1)).toMatchObject({
      eventType: 'order.created',
      schemaVersion: 1,
      correlationId: 'request-123',
    });

    await request(app).get(`/orders/${created.body.data.id}`).expect(200, {
      data: created.body.data,
    });
    await request(app)
      .get('/orders')
      .expect(200, { data: [created.body.data] });
  });

  it('returns an empty collection when there are no orders', async () => {
    const emptyApp = createApp({
      repository: new InMemoryOrderRepository(),
      publisher,
    });
    await request(emptyApp).get('/orders').expect(200, { data: [] });
  });

  it('rejects invalid order input without publishing', async () => {
    const before = publishedEvents.length;
    const response = await request(app)
      .post('/orders')
      .send({ customerId: '', items: [] })
      .expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(publishedEvents).toHaveLength(before);
  });

  it('returns a consistent not-found error', async () => {
    const response = await request(app).get('/orders/missing').expect(404);
    expect(response.body.error.code).toBe('ORDER_NOT_FOUND');
  });
});
