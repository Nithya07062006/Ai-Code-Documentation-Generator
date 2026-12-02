import { Router } from 'express';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notificationController';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);
router.get('/', getNotifications);
router.put('/read-all', markAllNotificationsRead);
router.put('/:notificationId/read', markNotificationRead);

export default router;
