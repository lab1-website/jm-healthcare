import { Router } from 'express';
import {
  getTests,
  getPackages,
  getCategories,
  triggerTestSync,
  getSyncInfo,
} from '../controllers/controller.tests.js';
import { requireAdminAuth } from '../middleware/middleware.auth.js';

const router = Router();

// Public read endpoints — strictly NO test prices returned
router.get('/', getTests);
router.get('/packages', getPackages);
router.get('/categories', getCategories);

// Protected manual LIS sync & status (Admin JWT required)
router.get('/sync-status', requireAdminAuth, getSyncInfo);
router.post('/sync', requireAdminAuth, triggerTestSync);

export default router;
