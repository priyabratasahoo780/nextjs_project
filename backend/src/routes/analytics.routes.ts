import { Router } from 'express';
import {
  getDashboardStats,
  getBookingAnalytics,
  getResourceAnalytics,
  getInventoryAnalytics,
  getIssueReturnAnalytics,
} from '../controllers/analytics.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/bookings', getBookingAnalytics);
router.get('/resources', getResourceAnalytics);
router.get('/inventory', getInventoryAnalytics);
router.get('/issues-returns', getIssueReturnAnalytics);

export default router;
