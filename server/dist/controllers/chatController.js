"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postMessage = exports.getMessages = exports.joinGroup = exports.createGroup = exports.getGroups = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Message_1 = require("../models/Message");
const Group_1 = require("../models/Group");
const notificationService_1 = require("../services/notificationService");
const activityLogService_1 = require("../services/activityLogService");
const isGroupMember = async (groupId, userId) => {
    if (!mongoose_1.default.Types.ObjectId.isValid(groupId))
        return false;
    return Boolean(await Group_1.Group.exists({ _id: groupId, members: userId }));
};
const getGroupId = (req) => {
    const { groupId } = req.params;
    return typeof groupId === 'string' ? groupId : undefined;
};
const getGroups = async (req, res) => {
    try {
        const groups = await Group_1.Group.find().sort({ name: 1 }).lean();
        res.status(200).json({
            success: true,
            data: groups.map((group) => ({
                id: group._id.toString(),
                name: group.name,
                description: group.description,
                category: group.category,
                memberCount: group.members.length,
                isMember: Boolean(req.user && group.members.some((member) => member.equals(req.user._id))),
            })),
        });
    }
    catch (error) {
        console.error('Get chat groups error:', error);
        res.status(500).json({ success: false, message: 'Could not load groups.' });
    }
};
exports.getGroups = getGroups;
const createGroup = async (req, res) => {
    try {
        const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
        const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
        if (!name || name.length > 80) {
            res.status(400).json({ success: false, message: 'Group name must be between 1 and 80 characters.' });
            return;
        }
        const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'group';
        const slug = `${baseSlug}-${new mongoose_1.default.Types.ObjectId().toString().slice(-6)}`;
        const group = await Group_1.Group.create({
            name,
            slug,
            description: description.slice(0, 300),
            creatorId: req.user._id,
            members: [req.user._id],
        });
        await (0, activityLogService_1.recordActivity)({
            actorId: req.user._id,
            actorName: req.user.name,
            actorEmail: req.user.email,
            actorRole: req.user.role,
            action: 'Created group',
            category: 'groups',
            targetType: 'Group',
            targetId: group._id.toString(),
            targetName: group.name,
            request: req,
        });
        res.status(201).json({
            success: true,
            data: {
                id: group._id.toString(),
                name: group.name,
                description: group.description,
                category: group.category,
                memberCount: group.members.length,
                isMember: true,
            },
        });
    }
    catch (error) {
        console.error('Create chat group error:', error);
        res.status(500).json({ success: false, message: 'Could not create group.' });
    }
};
exports.createGroup = createGroup;
const joinGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        if (typeof groupId !== 'string' || !mongoose_1.default.Types.ObjectId.isValid(groupId)) {
            res.status(400).json({ success: false, message: 'Invalid group ID.' });
            return;
        }
        const group = await Group_1.Group.findByIdAndUpdate(groupId, { $addToSet: { members: req.user._id } }, { new: true });
        if (!group) {
            res.status(404).json({ success: false, message: 'Group not found.' });
            return;
        }
        await (0, activityLogService_1.recordActivity)({
            actorId: req.user._id,
            actorName: req.user.name,
            actorEmail: req.user.email,
            actorRole: req.user.role,
            action: 'Joined group',
            category: 'groups',
            targetType: 'Group',
            targetId: group._id.toString(),
            targetName: group.name,
            request: req,
        });
        res.status(200).json({
            success: true,
            data: {
                id: group._id.toString(),
                name: group.name,
                description: group.description,
                category: group.category,
                memberCount: group.members.length,
                isMember: true,
            },
        });
    }
    catch (error) {
        console.error('Join chat group error:', error);
        res.status(500).json({ success: false, message: 'Could not join group.' });
    }
};
exports.joinGroup = joinGroup;
/**
 * @desc    Get all messages for a group (last 100)
 * @route   GET /api/chat/:groupId
 * @access  Private
 */
const getMessages = async (req, res) => {
    try {
        const groupId = getGroupId(req);
        if (!groupId || !mongoose_1.default.Types.ObjectId.isValid(groupId)) {
            res.status(400).json({ success: false, message: 'Invalid group ID.' });
            return;
        }
        if (!req.user || !(await isGroupMember(groupId, req.user._id))) {
            res.status(403).json({ success: false, message: 'Join this group to view its messages.' });
            return;
        }
        const messages = await Message_1.Message.find({ groupId })
            .sort({ createdAt: 1 })
            .limit(100);
        res.status(200).json({
            success: true,
            data: messages.map((message) => ({
                id: message._id.toString(),
                senderId: message.senderId.toString(),
                senderName: message.senderName,
                senderRole: message.senderRole,
                text: message.text,
                createdAt: message.createdAt.toISOString(),
            })),
        });
    }
    catch (error) {
        console.error('Get chat messages error:', error);
        res.status(500).json({ success: false, message: 'Could not load messages.' });
    }
};
exports.getMessages = getMessages;
/**
 * @desc    Post a new message to a group (also broadcast via Socket.IO)
 * @route   POST /api/chat/:groupId
 * @access  Private
 */
const postMessage = async (req, res) => {
    try {
        const groupId = getGroupId(req);
        if (!groupId || !mongoose_1.default.Types.ObjectId.isValid(groupId)) {
            res.status(400).json({ success: false, message: 'Invalid group ID.' });
            return;
        }
        const { text } = req.body;
        if (typeof text !== 'string' || !text.trim() || text.trim().length > 4000) {
            res.status(400).json({ success: false, message: 'Message must contain 1 to 4,000 characters.' });
            return;
        }
        if (!req.user || !(await isGroupMember(groupId, req.user._id))) {
            res.status(403).json({ success: false, message: 'Join this group before sending messages.' });
            return;
        }
        const group = await Group_1.Group.findById(groupId).select('name members').lean();
        if (!group) {
            res.status(404).json({ success: false, message: 'Group not found.' });
            return;
        }
        const message = await Message_1.Message.create({
            groupId,
            senderId: req.user._id,
            senderName: req.user.name,
            senderRole: req.user.role,
            text: text.trim(),
        });
        await (0, activityLogService_1.recordActivity)({
            actorId: req.user._id,
            actorName: req.user.name,
            actorEmail: req.user.email,
            actorRole: req.user.role,
            action: 'Sent group message',
            category: 'chat',
            targetType: 'Group',
            targetId: group._id.toString(),
            targetName: group.name,
            details: text.trim().slice(0, 180),
            request: req,
        });
        const data = {
            id: message._id.toString(),
            senderId: message.senderId.toString(),
            senderName: message.senderName,
            senderRole: message.senderRole,
            text: message.text,
            createdAt: message.createdAt.toISOString(),
        };
        const io = req.app.get('io');
        io?.to(groupId).emit('receive_message', data);
        await (0, notificationService_1.createNotifications)(group.members.filter((member) => !member.equals(req.user._id)), {
            title: `New message in ${group.name}`,
            description: `${message.senderName}: ${message.text.slice(0, 180)}`,
            type: 'chat',
        }, io);
        res.status(201).json({ success: true, data });
    }
    catch (error) {
        console.error('Post chat message error:', error);
        res.status(500).json({ success: false, message: 'Could not send message.' });
    }
};
exports.postMessage = postMessage;
