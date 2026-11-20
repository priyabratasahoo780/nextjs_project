import { Router } from 'express';
import {
  validateUniversityCode,
  getAllUniversities,
  getMyUniversity,
} from '../controllers/university.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/validate/:code', validateUniversityCode);
router.get('/', getAllUniversities);
router.get('/my', protect, getMyUniversity);

export default router;
