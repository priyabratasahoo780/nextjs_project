import { Router } from 'express';
import {
  getAllInventory,
  getInventoryByResource,
  getInventorySummary,
  updateInventory,
} from '../controllers/inventory.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/', getAllInventory);
router.get('/summary', getInventorySummary);
router.get('/:resourceId', getInventoryByResource);
router.patch('/:resourceId', updateInventory);

export default router;
