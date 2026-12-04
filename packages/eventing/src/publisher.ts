export interface EventPublisher {
  /** Publishes an event and resolves after the broker accepts it. */
  publish(event: {
    eventId: string;
    eventType: string;
    schemaVersion: number;
    occurredAt: string;
    correlationId: string;
    data: { order: unknown };
  }): Promise<string>;
}
