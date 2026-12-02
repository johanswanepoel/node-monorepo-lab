export interface EventPublisher {
  /** Publishes an event and resolves after the broker accepts it. */
  publish(event: { eventType: string; schemaVersion: number }): Promise<string>;
}
