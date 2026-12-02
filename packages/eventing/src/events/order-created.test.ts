import { createOrderCreatedEvent, orderCreatedEventSchema } from './order-created';

describe('order.created event contract', () => {
  it('creates a valid versioned event with correlation metadata', () => {
    const event = createOrderCreatedEvent(
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        customerId: 'customer-1',
        items: [{ sku: 'sku-1', quantity: 1 }],
        status: 'pending',
        createdAt: '2025-01-01T00:00:00.000Z',
      },
      'request-123',
    );
    expect(orderCreatedEventSchema.safeParse(event).success).toBe(true);
    expect(event.eventType).toBe('order.created');
    expect(event.schemaVersion).toBe(1);
    expect(event.correlationId).toBe('request-123');
  });
});
