import { Router } from 'express';
import { generateDoc, getHistory, getDashboardSummary, toggleSave, deleteDoc, getOllamaStatus } from '../controllers/docController';
import { protect } from '../middleware/auth';

const router = Router();

// Ollama health check
router.get('/ollama-status', getOllamaStatus);
router.get('/dashboard-summary', protect, getDashboardSummary);

// Generated documents are always tied to an authenticated user and saved.
router.post('/generate', protect, generateDoc);

// Protected user documentation history & bookmarking
router.get('/history', protect, getHistory);
router.put('/:id/save', protect, toggleSave);
router.delete('/:id', protect, deleteDoc);

export default router;
