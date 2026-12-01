import request from 'supertest';
import { createApp } from './app';
import { InMemoryOrderRepository } from './orders/in-memory-order-repository';

describe('Orders API', () => {
  const repository = new InMemoryOrderRepository();
  const app = createApp(repository);

  it('reports healthy', async () => {
    await request(app).get('/health').expect(200, { status: 'ok' });
  });

  it('creates an order, gets it by ID, and includes it in the collection', async () => {
    const created = await request(app)
      .post('/orders')
      .send({ customerId: 'customer-1', items: [{ sku: 'sku-1', quantity: 2 }] })
      .expect(201);

    expect(created.body.data).toMatchObject({
      customerId: 'customer-1',
      items: [{ sku: 'sku-1', quantity: 2 }],
      status: 'pending',
    });

    await request(app).get(`/orders/${created.body.data.id}`).expect(200, created.body);
    await request(app).get('/orders').expect(200, { data: [created.body.data] });
  });

  it('returns an empty collection when there are no orders', async () => {
    const emptyApp = createApp(new InMemoryOrderRepository());
    await request(emptyApp).get('/orders').expect(200, { data: [] });
  });

  it('rejects invalid order input', async () => {
    const response = await request(app)
      .post('/orders')
      .send({ customerId: '', items: [] })
      .expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns a consistent not-found error', async () => {
    const response = await request(app).get('/orders/missing').expect(404);
    expect(response.body.error.code).toBe('ORDER_NOT_FOUND');
  });
});
