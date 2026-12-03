import { GooglePubSubEventPublisher } from '@aol/eventing';
import { createApp } from './app';
import { createOrderRepository } from './orders/order-repository-factory';

const port = Number(process.env.PORT ?? 3000);
const topicName = process.env.ORDER_EVENTS_TOPIC ?? 'order-events';
const publisher = new GooglePubSubEventPublisher(topicName);
const app = createApp({
  repository: createOrderRepository(),
  publisher,
});

app.listen(port, '0.0.0.0', () => {
  console.log(JSON.stringify({ level: 'info', message: 'Orders service listening', port }));
});
