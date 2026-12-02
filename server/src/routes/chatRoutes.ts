import { Router } from 'express';
import { createGroup, getGroups, getMessages, joinGroup, postMessage } from '../controllers/chatController';
import { protect } from '../middleware/auth';

const router = Router();

// All chat routes require a logged-in user
router.use(protect);

router.get('/groups', getGroups);
router.post('/groups', createGroup);
router.post('/groups/:groupId/join', joinGroup);

// GET  /api/chat/:groupId  — load chat history for a group
router.get('/:groupId', getMessages);

// POST /api/chat/:groupId  — send a message to a group
router.post('/:groupId', postMessage);

export default router;
