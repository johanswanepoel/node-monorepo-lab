import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { EventPublisher } from '@aol/eventing';
import { orderCreatedEventSchema } from '@aol/eventing';
import type { PickingRepository } from './picking';

export async function handleOrderCreated(
  rawPayload: unknown,
  repository: PickingRepository,
  publisher: EventPublisher,
): Promise<{ created: boolean }> {
  const result = orderCreatedEventSchema.safeParse(rawPayload);
  if (!result.success) {
    throw new Error(`Invalid order.created event: ${result.error.message}`);
  }

  const event = result.data;
  const existing = await repository.findByOrderId(event.data.order.id);
  if (existing) return { created: false };

  const picking = await repository.createForOrder({
    orderId: event.data.order.id,
    items: event.data.order.items,
    correlationId: event.correlationId,
  });

  await publisher.publish({
    eventId: randomUUID(),
    eventType: 'picking.requested',
    schemaVersion: 1,
    occurredAt: new Date().toISOString(),
    correlationId: picking.correlationId,
    data: { pickingRequest: picking },
  });

  return { created: true };
}
