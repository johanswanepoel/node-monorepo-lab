import express, { type Application, type ErrorRequestHandler } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { createOrderCreatedEvent, type EventPublisher } from '@aol/eventing';
import type { OrderRepository } from './orders/order';
import { InMemoryOrderRepository } from './orders/in-memory-order-repository';

const createOrderSchema = z.object({
  customerId: z.string().trim().min(1).max(100),
  items: z
    .array(
      z.object({
        sku: z.string().trim().min(1).max(100),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

export function createApp(options: {
  repository?: OrderRepository;
  publisher: EventPublisher;
}): Application {
  const repository = options.repository ?? new InMemoryOrderRepository();
  const publisher = options.publisher;
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  app.post('/orders', async (request, response, next) => {
    const parsed = createOrderSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request body is invalid.',
          details: parsed.error.issues.map(({ path, message }) => ({ path, message })),
        },
      });
      return;
    }

    try {
      const order = await repository.create(parsed.data);
      const correlationId = request.header('x-correlation-id')?.trim() || randomUUID();
      const event = createOrderCreatedEvent(order, correlationId);
      const messageId = await publisher.publish(event);
      response
        .status(201)
        .location(`/orders/${order.id}`)
        .json({
          data: order,
          meta: { correlationId, eventMessageId: messageId },
        });
    } catch (error) {
      next(error);
    }
  });

  app.get('/orders', async (_request, response, next) => {
    try {
      response.status(200).json({ data: await repository.list() });
    } catch (error) {
      next(error);
    }
  });

  app.get('/orders/:id', async (request, response, next) => {
    try {
      const order = await repository.findById(request.params.id);
      if (!order) {
        response.status(404).json({
          error: { code: 'ORDER_NOT_FOUND', message: 'Order was not found.' },
        });
        return;
      }
      response.status(200).json({ data: order });
    } catch (error) {
      next(error);
    }
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      response.status(400).json({
        error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
      });
      return;
    }
    console.error('Unhandled request error', error);
    response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
    });
  };
  app.use(errorHandler);

  return app;
}
