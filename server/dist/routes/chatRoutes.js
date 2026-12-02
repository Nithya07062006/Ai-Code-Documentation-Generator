"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chatController_1 = require("../controllers/chatController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// All chat routes require a logged-in user
router.use(auth_1.protect);
router.get('/groups', chatController_1.getGroups);
router.post('/groups', chatController_1.createGroup);
router.post('/groups/:groupId/join', chatController_1.joinGroup);
// GET  /api/chat/:groupId  — load chat history for a group
router.get('/:groupId', chatController_1.getMessages);
// POST /api/chat/:groupId  — send a message to a group
router.post('/:groupId', chatController_1.postMessage);
exports.default = router;
