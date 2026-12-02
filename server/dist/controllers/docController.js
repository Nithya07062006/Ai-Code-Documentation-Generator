"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOllamaStatus = exports.deleteDoc = exports.toggleSave = exports.getHistory = exports.generateDoc = exports.getDashboardSummary = void 0;
const Document_1 = require("../models/Document");
const Group_1 = require("../models/Group");
const aiService_1 = require("../services/aiService");
const notificationService_1 = require("../services/notificationService");
const activityLogService_1 = require("../services/activityLogService");
/**
 * @desc    Get live per-user dashboard statistics and chart data
 * @route   GET /api/docs/dashboard-summary
 * @access  Private
 */
const getDashboardSummary = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }
        const userId = req.user._id;
        const weekStart = new Date();
        weekStart.setUTCHours(0, 0, 0, 0);
        weekStart.setUTCDate(weekStart.getUTCDate() - 6);
        const [totalDocs, generatedThisWeek, savedDocs, totals, languageUsage, dailyUsage, groupsJoined, recentDocs] = await Promise.all([
            Document_1.DocItem.countDocuments({ userId }),
            Document_1.DocItem.countDocuments({ userId, createdAt: { $gte: weekStart } }),
            Document_1.DocItem.countDocuments({ userId, isSaved: true }),
            Document_1.DocItem.aggregate([
                { $match: { userId } },
                { $group: { _id: null, tokensUsed: { $sum: '$tokensUsed' } } },
            ]),
            Document_1.DocItem.aggregate([
                { $match: { userId } },
                { $group: { _id: '$language', documents: { $sum: 1 } } },
                { $sort: { documents: -1 } },
            ]),
            Document_1.DocItem.aggregate([
                { $match: { userId, createdAt: { $gte: weekStart } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
                        documents: { $sum: 1 },
                    },
                },
            ]),
            Group_1.Group.countDocuments({ members: userId }),
            Document_1.DocItem.find({ userId })
                .select('title language docType snippetPreview tokensUsed isSaved status createdAt')
                .sort({ createdAt: -1 })
                .limit(10)
                .lean(),
        ]);
        const totalTokensUsed = totals[0]?.tokensUsed || 0;
        const totalLanguageDocs = languageUsage.reduce((sum, item) => sum + item.documents, 0);
        const languageColors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#64748b'];
        const languageStats = languageUsage.map((item, index) => ({
            name: item._id,
            docCount: item.documents,
            percentage: totalLanguageDocs ? Math.round((item.documents / totalLanguageDocs) * 100) : 0,
            color: languageColors[index % languageColors.length],
        }));
        const dailyCounts = new Map(dailyUsage.map((item) => [item._id, item.documents]));
        const generationTrends = Array.from({ length: 7 }, (_, index) => {
            const date = new Date(weekStart);
            date.setUTCDate(weekStart.getUTCDate() + index);
            const key = date.toISOString().slice(0, 10);
            return {
                day: new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(date),
                documents: dailyCounts.get(key) || 0,
            };
        });
        res.status(200).json({
            success: true,
            stats: { totalDocs, generatedThisWeek, savedDocs, totalTokensUsed, groupsJoined },
            languageStats,
            generationTrends,
            recentDocs: recentDocs.map((doc) => ({
                id: doc._id.toString(),
                title: doc.title,
                language: doc.language,
                docType: doc.docType,
                snippetPreview: doc.snippetPreview,
                tokensUsed: doc.tokensUsed,
                isSaved: doc.isSaved,
                status: doc.status,
                createdAt: doc.createdAt,
            })),
        });
    }
    catch (error) {
        console.error('User Dashboard Summary Error:', error);
        res.status(500).json({ success: false, message: error.message || 'Could not load dashboard data.' });
    }
};
exports.getDashboardSummary = getDashboardSummary;
/**
 * @desc    Generate documentation from source code using Ollama & save to MongoDB Atlas
 * @route   POST /api/docs/generate
 * @access  Private
 */
const generateDoc = async (req, res) => {
    try {
        const { sourceCode, language = 'TypeScript', docType = 'Full API', title } = req.body;
        if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
            res.status(400).json({ success: false, message: 'Please provide source code to document.' });
            return;
        }
        if (sourceCode.length > 100_000) {
            res.status(413).json({ success: false, message: 'Source code must be 100,000 characters or fewer.' });
            return;
        }
        if (typeof language !== 'string' || !language.trim()) {
            res.status(400).json({ success: false, message: 'Please provide a programming language.' });
            return;
        }
        const supportedDocTypes = ['Full API', 'Docstring', 'Explanation', 'Architecture', 'Refactor Guide'];
        if (!supportedDocTypes.includes(docType)) {
            res.status(400).json({ success: false, message: 'Please choose a supported documentation type.' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required.' });
            return;
        }
        // Call Ollama AI engine
        const aiResult = await (0, aiService_1.generateDocumentationWithOllama)({
            sourceCode,
            language,
            docType,
        });
        const detectedLanguage = aiResult.detectedLanguage;
        const suggestedTitle = aiResult.content.match(/^#\s*Code Explanation:\s*(.+)$/im)?.[1]?.trim();
        const docTitle = typeof title === 'string' && title.trim()
            ? title.trim().slice(0, 120)
            : (suggestedTitle || `Code Explanation - ${detectedLanguage}`).slice(0, 120);
        const savedRecord = await Document_1.DocItem.create({
            userId: req.user._id,
            title: docTitle,
            language: detectedLanguage,
            docType,
            sourceCode,
            generatedContent: aiResult.content,
            snippetPreview: aiResult.content.slice(0, 200).replace(/#/g, '').trim(),
            tokensUsed: aiResult.tokensUsed,
            isSaved: false,
            status: 'completed',
        });
        await (0, notificationService_1.createNotifications)([req.user._id], {
            title: 'Documentation is ready',
            description: `${docTitle} was generated successfully.`,
            type: 'documentation',
        }, req.app.get('io'));
        await (0, activityLogService_1.recordActivity)({
            actorId: req.user._id,
            actorName: req.user.name,
            actorEmail: req.user.email,
            actorRole: req.user.role,
            action: 'Generated documentation',
            category: 'documents',
            targetType: 'Document',
            targetId: savedRecord._id.toString(),
            targetName: docTitle,
            details: `${docType} · ${detectedLanguage}`,
            request: req,
        });
        res.status(200).json({
            success: true,
            data: {
                id: savedRecord._id.toString(),
                title: docTitle,
                language: detectedLanguage,
                docType,
                content: aiResult.content,
                tokensUsed: aiResult.tokensUsed,
                model: aiResult.model,
                createdAt: savedRecord.createdAt.toISOString(),
            },
        });
    }
    catch (error) {
        console.error('Doc Generation Error:', error);
        const message = error instanceof Error ? error.message : 'Internal server error';
        const statusCode = message.includes('Ollama') ? 503 : 500;
        res.status(statusCode).json({ success: false, message });
    }
};
exports.generateDoc = generateDoc;
/**
 * @desc    Get user's documentation history from MongoDB Atlas
 * @route   GET /api/docs/history
 * @access  Private
 */
const getHistory = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }
        const docs = await Document_1.DocItem.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: docs.length,
            data: docs.map((doc) => ({
                id: doc._id.toString(),
                title: doc.title,
                language: doc.language,
                docType: doc.docType,
                content: doc.generatedContent,
                snippetPreview: doc.snippetPreview,
                tokensUsed: doc.tokensUsed,
                isSaved: doc.isSaved,
                status: doc.status,
                createdAt: doc.createdAt.toISOString(),
                updatedAt: doc.updatedAt.toISOString(),
            })),
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getHistory = getHistory;
/**
 * @desc    Toggle saved/starred status of a document
 * @route   PUT /api/docs/:id/save
 * @access  Private
 */
const toggleSave = async (req, res) => {
    try {
        const doc = await Document_1.DocItem.findOne({ _id: req.params.id, userId: req.user?._id });
        if (!doc) {
            res.status(404).json({ success: false, message: 'Document not found' });
            return;
        }
        doc.isSaved = !doc.isSaved;
        await doc.save();
        if (req.user) {
            await (0, activityLogService_1.recordActivity)({
                actorId: req.user._id,
                actorName: req.user.name,
                actorEmail: req.user.email,
                actorRole: req.user.role,
                action: doc.isSaved ? 'Saved document' : 'Removed saved document',
                category: 'documents',
                targetType: 'Document',
                targetId: doc._id.toString(),
                targetName: doc.title,
                request: req,
            });
        }
        res.status(200).json({
            success: true,
            isSaved: doc.isSaved,
            message: doc.isSaved ? 'Document bookmarked in vault.' : 'Bookmark removed.',
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.toggleSave = toggleSave;
/**
 * @desc    Delete documentation artifact
 * @route   DELETE /api/docs/:id
 * @access  Private
 */
const deleteDoc = async (req, res) => {
    try {
        const doc = await Document_1.DocItem.findOneAndDelete({ _id: req.params.id, userId: req.user?._id });
        if (!doc) {
            res.status(404).json({ success: false, message: 'Document not found' });
            return;
        }
        if (req.user) {
            await (0, activityLogService_1.recordActivity)({
                actorId: req.user._id,
                actorName: req.user.name,
                actorEmail: req.user.email,
                actorRole: req.user.role,
                action: 'Deleted document',
                category: 'documents',
                targetType: 'Document',
                targetId: doc._id.toString(),
                targetName: doc.title,
                request: req,
            });
        }
        res.status(200).json({
            success: true,
            message: 'Document deleted from history.',
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteDoc = deleteDoc;
/**
 * @desc    Check Ollama connection & available models
 * @route   GET /api/docs/ollama-status
 * @access  Public
 */
const getOllamaStatus = async (_req, res) => {
    const status = await (0, aiService_1.checkOllamaHealth)();
    res.status(200).json({
        success: true,
        ...status,
    });
};
exports.getOllamaStatus = getOllamaStatus;
