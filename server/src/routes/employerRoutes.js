import { Router } from 'express';
import { employerService as defaultService } from '../services/employerService.js';
import { validateJson } from '../middleware/validateJson.js';

/** Employer profiles: list, read one, and create. */
export function createEmployerRouter(service = defaultService) {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      res.json({ items: await service.list() });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      res.json(await service.getById(req.params.id));
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validateJson, async (req, res, next) => {
    try {
      res.status(201).json(await service.create(req.body));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
