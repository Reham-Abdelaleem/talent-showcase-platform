import { Router } from 'express';
import mongoose from 'mongoose';
import { learnerService as defaultService } from '../services/learnerService.js';

/** Health check and filter options (tracks, statuses, skills) for the dashboard. */
export function createMetaRouter(service = defaultService) {
  const router = Router();

  router.get('/health', (req, res) => {
    const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] ?? 'unknown';
    res.json({ status: 'ok', database: dbState, uptimeSeconds: Math.round(process.uptime()) });
  });

  router.get('/meta', async (req, res, next) => {
    try {
      res.json(await service.getMeta());
    } catch (err) {
      next(err);
    }
  });

  return router;
}
