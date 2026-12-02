"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Apply authentication & admin authorization to all admin routes
router.use(auth_1.protect);
router.use(auth_1.adminOnly);
// Admin endpoints
router.get('/stats', adminController_1.getOverviewStats);
router.get('/users', adminController_1.getAllUsers);
router.get('/documents', adminController_1.getAllDocuments);
router.get('/documents/:id', adminController_1.getDocumentForReview);
router.put('/users/:id/status', adminController_1.toggleUserStatus);
router.get('/analytics', adminController_1.getSystemAnalytics);
router.get('/groups', adminController_1.getAllGroups);
router.delete('/groups/:id', adminController_1.deleteGroup);
router.get('/activity-logs', adminController_1.getActivityLogs);
exports.default = router;
