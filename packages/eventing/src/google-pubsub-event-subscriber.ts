import { PubSub, type Message, type Subscription } from '@google-cloud/pubsub';

export type EventMessageHandler = (payload: unknown) => Promise<void>;

/** Pull-subscription adapter. Failed handlers nack messages for Pub/Sub redelivery. */
export class GooglePubSubEventSubscriber {
  private readonly subscription: Subscription;
  private started = false;

  constructor(
    subscriptionName: string,
    projectId = process.env.GOOGLE_CLOUD_PROJECT ?? 'local-project',
  ) {
    if (!subscriptionName.trim()) {
      throw new Error('A Pub/Sub subscription name must be configured.');
    }
    this.subscription = new PubSub({ projectId }).subscription(subscriptionName);
  }

  start(handler: EventMessageHandler): void {
    if (this.started) return;
    this.started = true;

    this.subscription.on('message', (message: Message) => {
      void this.processMessage(message, handler);
    });
    this.subscription.on('error', (error: Error) => {
      console.error('Pub/Sub subscription error', error);
    });
  }

  async close(): Promise<void> {
    await this.subscription.close();
  }

  private async processMessage(message: Message, handler: EventMessageHandler): Promise<void> {
    try {
      const payload: unknown = JSON.parse(message.data.toString('utf8'));
      await handler(payload);
      message.ack();
    } catch (error) {
      console.error('Failed to process Pub/Sub message; requesting redelivery', {
        messageId: message.id,
        error,
      });
      message.nack();
    }
  }
}
