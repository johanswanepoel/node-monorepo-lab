import { PubSub } from '@google-cloud/pubsub';
import type { EventEnvelope, EventPublisher } from './publisher';

/** Google Cloud Pub/Sub adapter. The SDK honors PUBSUB_EMULATOR_HOST for local development. */
export class GooglePubSubEventPublisher implements EventPublisher {
  private readonly topic;

  constructor(topicName: string, projectId = process.env.GOOGLE_CLOUD_PROJECT ?? 'local-project') {
    if (!topicName.trim()) {
      throw new Error('A Pub/Sub topic name must be configured.');
    }
    this.topic = new PubSub({ projectId }).topic(topicName);
  }

  async publish(event: EventEnvelope): Promise<string> {
    const messageId = await this.topic.publishMessage({
      data: Buffer.from(JSON.stringify(event)),
      attributes: {
        eventId: event.eventId,
        eventType: event.eventType,
        schemaVersion: String(event.schemaVersion),
        correlationId: event.correlationId,
      },
    });
    return messageId;
  }
}
