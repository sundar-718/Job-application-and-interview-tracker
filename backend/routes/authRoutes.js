import express from 'express';
import { registerUser, loginUser, getMe } from '../controllers/authController.js';
import { registerValidationRules, loginValidationRules, validate } from '../validators/authValidator.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerValidationRules, validate, registerUser);
router.post('/login', loginValidationRules, validate, loginUser);
router.get('/me', protect, getMe);

export default router;
