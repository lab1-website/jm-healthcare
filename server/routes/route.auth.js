import { Router } from 'express';
import { loginAdmin, getAuthStatus } from '../controllers/controller.auth.js';
import { requireAdminAuth } from '../middleware/middleware.auth.js';

const router = Router();

router.post('/login', loginAdmin);
router.get('/me', requireAdminAuth, getAuthStatus);

export default router;
