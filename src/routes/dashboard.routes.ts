import { Router } from 'express';
import { getDashboardStats, getRecentActivity } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/recent-activity', getRecentActivity);

export default router;
