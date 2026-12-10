import { Router } from 'express';
import { learnerService as defaultService } from '../services/learnerService.js';
import { validateJson } from '../middleware/validateJson.js';
import { parseSearchQuery } from '../utils/validators.js';

/** Express routes for talent queries and learner records. Services are injected for testing. */
export function createLearnerRouter(service = defaultService) {
  const router = Router();

  // GET /api/learners?skills=React,Node.js&mode=all&track=&status=&minScore=&page=&limit=
  router.get('/', async (req, res, next) => {
    try {
      const criteria = parseSearchQuery(req.query);
      res.json(await service.searchLearners(criteria));
    } catch (err) {
      next(err);
    }
  });

  router.get('/:learnerId', async (req, res, next) => {
    try {
      res.json(await service.getLearnerById(req.params.learnerId));
    } catch (err) {
      next(err);
    }
  });

  // PUT /api/learners/:learnerId/status  { "availability_status": "Open to Offers" }
  router.put('/:learnerId/status', validateJson, async (req, res, next) => {
    try {
      res.json(await service.updateAvailability(req.params.learnerId, req.body));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
