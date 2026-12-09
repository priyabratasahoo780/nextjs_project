import { Router } from 'express';
import {
  createResource,
  getAllResources,
  getResourceById,
  checkResourceAvailability,
  updateResource,
  deleteResource,
} from '../controllers/resource.controller.js';
import { protect, optionalProtect } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';
import { validate } from '../validators/auth.validator.js';
import { createResourceSchema, updateResourceSchema } from '../validators/resource.validator.js';

const router = Router();

router.get('/', optionalProtect, getAllResources);
router.get('/:id', optionalProtect, getResourceById);
router.get('/:id/availability', optionalProtect, checkResourceAvailability);
router.post('/', protect, requireAdmin, validate(createResourceSchema), createResource);
router.patch('/:id', protect, requireAdmin, validate(updateResourceSchema), updateResource);
router.delete('/:id', protect, requireAdmin, deleteResource);

export default router;
