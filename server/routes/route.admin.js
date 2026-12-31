import { Router } from 'express';
import {
  getAdminStats,
  getAdminBookings,
  updateBookingStatus,
  retryBookingLisSync,
  updateEnquiryStatus,
} from '../controllers/controller.admin.js';
import { loginAdmin, getAuthStatus } from '../controllers/controller.auth.js';
import { requireAdminAuth } from '../middleware/middleware.auth.js';

const router = Router();

router.post('/login', loginAdmin);
router.get('/me', requireAdminAuth, getAuthStatus);

router.get('/stats', requireAdminAuth, getAdminStats);
router.get('/bookings', requireAdminAuth, getAdminBookings);
router.patch('/bookings/:id/status', requireAdminAuth, updateBookingStatus);
router.put('/bookings/:id/status', requireAdminAuth, updateBookingStatus);
router.post('/bookings/:id/retry-lis', requireAdminAuth, retryBookingLisSync);
router.patch('/enquiries/:id/status', requireAdminAuth, updateEnquiryStatus);

export default router;
