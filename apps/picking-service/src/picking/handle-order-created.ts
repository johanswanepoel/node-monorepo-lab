import { randomUUID } from 'node:crypto';
import { orderCreatedEventSchema } from '@aol/eventing';
import type { EventPublisher } from '@aol/eventing';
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
  const picking = existing ?? (await repository.createForOrder({
    orderId: event.data.order.id,
    items: event.data.order.items,
    correlationId: event.correlationId,
  }));

  // Re-publish on redelivery so a prior publish failure can be retried. The stable
  // event ID lets downstream consumers deduplicate if the broker redelivers.
  await publisher.publish({
    eventId: picking.id,
    eventType: 'picking.requested',
    schemaVersion: 1,
    occurredAt: picking.createdAt,
    correlationId: picking.correlationId,
    data: { pickingRequest: picking },
  });

  return { created: !existing };
}
