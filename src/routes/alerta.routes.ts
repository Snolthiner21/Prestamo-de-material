import { Router } from 'express';
import {
    getAllAlertas,
    markAlertaAsRead,
    getUnreadCount,
    checkExpiredFolios,
} from '../controllers/alerta.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication and admin/profesor role
router.use(authenticate);
router.use(authorize('admin', 'profesor'));

router.get('/', getAllAlertas);
router.get('/unread-count', getUnreadCount);
router.post('/check-expired', checkExpiredFolios);
router.put('/:id/read', markAlertaAsRead);

export default router;

