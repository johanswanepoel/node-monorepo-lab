import { randomUUID } from 'node:crypto';
import { z } from 'zod';

const orderSchema = z.object({
  id: z.string().uuid(),
  customerId: z.string(),
  items: z.array(
    z.object({
      sku: z.string(),
      quantity: z.number().int().positive(),
    }),
  ),
  status: z.enum(['pending', 'picking', 'completed', 'cancelled']),
  createdAt: z.string().datetime(),
});

export const orderCreatedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('order.created'),
  schemaVersion: z.literal(1),
  occurredAt: z.string().datetime(),
  correlationId: z.string().min(1),
  data: z.object({ order: orderSchema }),
});

export type OrderCreatedEvent = z.infer<typeof orderCreatedEventSchema>;

export function createOrderCreatedEvent(
  order: OrderCreatedEvent['data']['order'],
  correlationId: string,
): OrderCreatedEvent {
  return orderCreatedEventSchema.parse({
    eventId: randomUUID(),
    eventType: 'order.created',
    schemaVersion: 1,
    occurredAt: new Date().toISOString(),
    correlationId,
    data: { order },
  });
}
