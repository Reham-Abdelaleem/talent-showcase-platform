import { Router } from 'express';
import { statsService as defaultService } from '../services/statsService.js';

/** GET /api/stats returns the dashboard summary counts. */
export function createStatsRouter(service = defaultService) {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      res.json(await service.getSummary());
    } catch (err) {
      next(err);
    }
  });

  return router;
}
