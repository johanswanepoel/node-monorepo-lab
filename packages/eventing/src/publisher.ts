export interface EventEnvelope {
  eventId: string;
  eventType: string;
  schemaVersion: number;
  occurredAt: string;
  correlationId: string;
  data: Record<string, unknown>;
}

export interface EventPublisher {
  /** Publishes an event and resolves after the broker accepts it. */
  publish(event: EventEnvelope): Promise<string>;
}
