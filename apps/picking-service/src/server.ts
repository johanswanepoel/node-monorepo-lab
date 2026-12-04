import { GooglePubSubEventPublisher, GooglePubSubEventSubscriber } from '@aol/eventing';
import { createApp } from './app';
import { handleOrderCreated } from './picking/handle-order-created';
import { InMemoryPickingRepository } from './picking/in-memory-picking-repository';

const port = Number(process.env.PORT ?? 3001);
const projectId = process.env.GOOGLE_CLOUD_PROJECT ?? 'local-project';
const subscriptionName = process.env.ORDER_CREATED_SUBSCRIPTION ?? 'order-created-picking';
const pickingTopic = process.env.PICKING_EVENTS_TOPIC ?? 'picking-events';
const repository = new InMemoryPickingRepository();
const publisher = new GooglePubSubEventPublisher(pickingTopic, projectId);
const subscriber = new GooglePubSubEventSubscriber(subscriptionName, projectId);
const app = createApp(repository);

subscriber.start(async (payload) => {
  await handleOrderCreated(payload, repository, publisher);
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(JSON.stringify({ level: 'info', message: 'Picking service listening', port }));
});

async function shutdown(signal: string): Promise<void> {
  console.log(JSON.stringify({ level: 'info', message: 'Shutting down Picking Service', signal }));
  server.close();
  await subscriber.close();
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));
