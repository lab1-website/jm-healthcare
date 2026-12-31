import { Router } from 'express';
import { createEnquiry, listEnquiries } from '../controllers/controller.enquiry.js';
import { requireAdminAuth } from '../middleware/middleware.auth.js';

const router = Router();

router.post('/', createEnquiry);
router.get('/', requireAdminAuth, listEnquiries);

export default router;
