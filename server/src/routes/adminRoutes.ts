import { Router } from 'express';
import {
  getOverviewStats,
  getAllUsers,
  getAllDocuments,
  getDocumentForReview,
  toggleUserStatus,
  getSystemAnalytics,
  getAllGroups,
  deleteGroup,
  getActivityLogs,
} from '../controllers/adminController';
import { protect, adminOnly } from '../middleware/auth';

const router = Router();

// Apply authentication & admin authorization to all admin routes
router.use(protect);
router.use(adminOnly);

// Admin endpoints
router.get('/stats', getOverviewStats);
router.get('/users', getAllUsers);
router.get('/documents', getAllDocuments);
router.get('/documents/:id', getDocumentForReview);
router.put('/users/:id/status', toggleUserStatus);
router.get('/analytics', getSystemAnalytics);
router.get('/groups', getAllGroups);
router.delete('/groups/:id', deleteGroup);
router.get('/activity-logs', getActivityLogs);

export default router;
