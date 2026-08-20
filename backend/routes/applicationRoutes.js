import express from 'express';
import {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { applicationValidationRules } from '../validators/applicationValidator.js';
import { validate } from '../validators/authValidator.js'; // reusable validate middleware

const router = express.Router();

// Guard all applications routes
router.use(protect);

router
  .route('/')
  .get(getApplications)
  .post(applicationValidationRules, validate, createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .put(applicationValidationRules, validate, updateApplication)
  .delete(deleteApplication);

export default router;
