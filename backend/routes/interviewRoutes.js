import express from 'express';
import {
  getInterviews,
  getInterviewById,
  createInterview,
  updateInterview,
  deleteInterview,
} from '../controllers/interviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { interviewValidationRules } from '../validators/interviewValidator.js';
import { validate } from '../validators/authValidator.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getInterviews)
  .post(interviewValidationRules, validate, createInterview);

router
  .route('/:id')
  .get(getInterviewById)
  .put(interviewValidationRules, validate, updateInterview)
  .delete(deleteInterview);

export default router;
