import { Router } from 'express';
import {
  createIssue,
  getAllIssues,
  getIssueById,
  getOverdueIssues,
} from '../controllers/issue.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import { validate } from '../validators/auth.validator.js';
import { createIssueSchema } from '../validators/issue-return.validator.js';

const router = Router();

router.use(protect, requireAdmin);

router.post('/', validate(createIssueSchema), createIssue);
router.get('/', getAllIssues);
router.get('/overdue', getOverdueIssues);
router.get('/:id', getIssueById);

export default router;
