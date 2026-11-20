import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  updateUserStatus,
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';

const router = Router();

router.use(protect);

router.get('/', requireAdmin, getAllUsers);
router.get('/:id', requireAdmin, getUserById);
router.patch('/:id/status', requireAdmin, updateUserStatus);

export default router;
