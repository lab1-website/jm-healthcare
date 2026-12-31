import { Router } from 'express';
import {
  uploadPrescription,
  createBooking,
  listBookingsForLIS,
  getBookingForLIS,
  handleBookingsRootGet,
} from '../controllers/controller.booking.js';
import { requireExternalFetchAuth } from '../middleware/middleware.auth.js';
import { uploadPrescriptionMiddleware } from '../middleware/middleware.upload.js';

export const bookingRouter = Router();

// Patient-facing endpoints
bookingRouter.post('/prescription', uploadPrescriptionMiddleware, uploadPrescription);
bookingRouter.post('/', createBooking);

// External LIS Workstation Pull API (must define /list before /:id)
bookingRouter.get('/list', requireExternalFetchAuth, listBookingsForLIS);
bookingRouter.get('/', requireExternalFetchAuth, handleBookingsRootGet);
bookingRouter.get('/:id', requireExternalFetchAuth, getBookingForLIS);

// Public LIS Pull aliases: /api/public/bookings & /api/public/booking
export const publicBookingRouter = Router();
publicBookingRouter.get('/bookings', requireExternalFetchAuth, listBookingsForLIS);
publicBookingRouter.get('/booking', requireExternalFetchAuth, handleBookingsRootGet);

export default bookingRouter;
