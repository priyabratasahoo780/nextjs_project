import { Router } from 'express';
import {
  createBooking,
  getAllBookings,
  getMyBookings,
  getBookingById,
  approveBooking,
  rejectBooking,
  cancelBooking,
} from '../controllers/booking.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import { validate } from '../validators/auth.validator.js';
import {
  createBookingSchema,
  approveBookingSchema,
  rejectBookingSchema,
} from '../validators/booking.validator.js';

const router = Router();

router.use(protect);

router.post('/', validate(createBookingSchema), createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/', requireAdmin, getAllBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/approve', requireAdmin, validate(approveBookingSchema), approveBooking);
router.patch('/:id/reject', requireAdmin, validate(rejectBookingSchema), rejectBooking);

export default router;
