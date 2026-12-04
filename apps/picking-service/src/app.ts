import express, { type Application, type ErrorRequestHandler } from 'express';
import { InMemoryPickingRepository } from './picking/in-memory-picking-repository';
import { PickingRepository } from './picking/picking';

export function createApp(
  repository: PickingRepository = new InMemoryPickingRepository(),
): Application {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  app.get('/picking-requests', async (_request, response, next) => {
    try {
      response.status(200).json({ data: await repository.list() });
    } catch (error) {
      next(error);
    }
  });

  app.get('/picking-requests/:id', async (request, response, next) => {
    try {
      const picking = await repository.findById(request.params.id);
      if (!picking) {
        response.status(404).json({
          error: { code: 'PICKING_REQUEST_NOT_FOUND', message: 'Picking request was not found.' },
        });
        return;
      }
      response.status(200).json({ data: picking });
    } catch (error) {
      next(error);
    }
  });

  const errorHandler: ErrorRequestHandler = (_error, _request, response, _next) => {
    response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
    });
  };
  app.use(errorHandler);
  return app;
}
