"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const docController_1 = require("../controllers/docController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Ollama health check
router.get('/ollama-status', docController_1.getOllamaStatus);
router.get('/dashboard-summary', auth_1.protect, docController_1.getDashboardSummary);
// Generated documents are always tied to an authenticated user and saved.
router.post('/generate', auth_1.protect, docController_1.generateDoc);
// Protected user documentation history & bookmarking
router.get('/history', auth_1.protect, docController_1.getHistory);
router.put('/:id/save', auth_1.protect, docController_1.toggleSave);
router.delete('/:id', auth_1.protect, docController_1.deleteDoc);
exports.default = router;
