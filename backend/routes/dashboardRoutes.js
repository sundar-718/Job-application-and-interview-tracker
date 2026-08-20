import express from 'express';
import { getStats, seedData } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.post('/seed', seedData);

export default router;
