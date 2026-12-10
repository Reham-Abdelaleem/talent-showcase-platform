import { Router } from 'express';
import { interviewService as defaultService } from '../services/interviewService.js';
import { validateJson } from '../middleware/validateJson.js';

/** POST /api/interview-requests lets an employer request time with a learner. */
export function createInterviewRouter(service = defaultService) {
  const router = Router();

  router.post('/', validateJson, async (req, res, next) => {
    try {
      const created = await service.createRequest(req.body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
