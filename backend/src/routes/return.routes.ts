import { Router } from 'express';
import {
  createReturn,
  getAllReturns,
  getReturnById,
  getReturnHistory,
} from '../controllers/return.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import { validate } from '../validators/auth.validator.js';
import { createReturnSchema } from '../validators/issue-return.validator.js';

const router = Router();

router.use(protect, requireAdmin);

router.post('/', validate(createReturnSchema), createReturn);
router.get('/', getAllReturns);
router.get('/history', getReturnHistory);
router.get('/:id', getReturnById);

export default router;
