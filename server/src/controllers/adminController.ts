import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth';
import { User } from '../models/User';
import { DocItem } from '../models/Document';
import { Group } from '../models/Group';
import { Message } from '../models/Message';
import { ActivityLog } from '../models/ActivityLog';
import { recordActivity } from '../services/activityLogService';

/**
 * @desc    Get real platform statistics from MongoDB Atlas
 * @route   GET /api/admin/stats
 * @access  Private / Admin Only
 */
export const getOverviewStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const activeUsers = await User.countDocuments({ role: 'user', status: 'active' });
    const totalDocs = await DocItem.countDocuments();
    const totalGroups = await Group.countDocuments();

    // Calculate total tokens processed across all documents
    const tokenAggregation = await DocItem.aggregate([
      { $group: { _id: null, totalTokens: { $sum: '$tokensUsed' } } },
    ]);
    const totalTokensUsed = tokenAggregation[0]?.totalTokens || 0;

    // Fetch the 5 most recent registrations
    const recentUsers = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    // Fetch recent documentation generation events
    const recentDocs = await DocItem.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalDocs,
        totalGroups,
        totalTokensUsed,
      },
      recentUsers: recentUsers.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        status: user.status,
        createdAt: user.createdAt,
      })),
      recentDocs: recentDocs.map((doc) => {
        const owner = doc.userId as unknown as { _id: { toString(): string }; name: string; email: string } | null;
        return {
          id: doc._id.toString(),
          title: doc.title,
          language: doc.language,
          docType: doc.docType,
          tokensUsed: doc.tokensUsed,
          createdAt: doc.createdAt,
          owner: owner ? { name: owner.name, email: owner.email } : null,
        };
      }),
    });
  } catch (error: any) {
    console.error('Admin Stats Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
};

/**
 * @desc    Get directory of all registered users
 * @route   GET /api/admin/users
 * @access  Private / Admin Only
 */
export const getAllUsers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { search, status } = req.query;

    const query: Record<string, any> = { role: 'user' };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search && typeof search === 'string') {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    const usage = await DocItem.aggregate([
      { $group: { _id: '$userId', documentsGenerated: { $sum: 1 }, tokensUsed: { $sum: '$tokensUsed' } } },
    ]);
    const usageByUser = new Map(usage.map((item) => [item._id.toString(), item]));

    res.status(200).json({
      success: true,
      count: users.length,
      users: users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        documentsGenerated: usageByUser.get(user._id.toString())?.documentsGenerated || 0,
        tokensUsed: usageByUser.get(user._id.toString())?.tokensUsed || 0,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    List recent documentation records across the platform for admin review
 * @route   GET /api/admin/documents
 * @access  Private / Admin Only
 */
export const getAllDocuments = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const docQuery: Record<string, any> = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matchingUsers = await User.find({
        $or: [
          { name: { $regex: safeSearch, $options: 'i' } },
          { email: { $regex: safeSearch, $options: 'i' } },
        ],
      }).select('_id');
      docQuery.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { language: { $regex: safeSearch, $options: 'i' } },
        { docType: { $regex: safeSearch, $options: 'i' } },
        { userId: { $in: matchingUsers.map((user) => user._id) } },
      ];
    }

    const documents = await DocItem.find(docQuery)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.status(200).json({
      success: true,
      count: documents.length,
      limit: 100,
      documents: documents.map((doc) => {
        const owner = doc.userId as unknown as { _id: { toString(): string }; name: string; email: string } | null;
        return {
          id: doc._id.toString(),
          title: doc.title,
          language: doc.language,
          docType: doc.docType,
          snippetPreview: doc.snippetPreview,
          tokensUsed: doc.tokensUsed,
          isSaved: doc.isSaved,
          status: doc.status,
          createdAt: doc.createdAt,
          owner: owner ? { id: owner._id.toString(), name: owner.name, email: owner.email } : null,
        };
      }),
    });
  } catch (error: any) {
    console.error('Admin Document Review Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Could not load generated documents.' });
  }
};

/**
 * @desc    Inspect source and generated output for one document
 * @route   GET /api/admin/documents/:id
 * @access  Private / Admin Only
 */
export const getDocumentForReview = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const documentId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      res.status(404).json({ success: false, message: 'Document not found.' });
      return;
    }

    const doc = await DocItem.findById(documentId)
      .populate('userId', 'name email')
      .lean();
    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found.' });
      return;
    }

    const owner = doc.userId as unknown as { _id: { toString(): string }; name: string; email: string } | null;
    res.status(200).json({
      success: true,
      document: {
        id: doc._id.toString(),
        title: doc.title,
        language: doc.language,
        docType: doc.docType,
        sourceCode: doc.sourceCode,
        generatedContent: doc.generatedContent,
        snippetPreview: doc.snippetPreview,
        tokensUsed: doc.tokensUsed,
        isSaved: doc.isSaved,
        status: doc.status,
        createdAt: doc.createdAt,
        owner: owner ? { id: owner._id.toString(), name: owner.name, email: owner.email } : null,
      },
    });
  } catch (error: any) {
    console.error('Admin Document Inspection Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Could not inspect this document.' });
  }
};

/**
 * @desc    Suspend or activate a user account in MongoDB Atlas
 * @route   PUT /api/admin/users/:id/status
 * @access  Private / Admin Only
 */
export const toggleUserStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found in database.' });
      return;
    }

    // Protect root admin account from suspension
    if (user.role === 'admin' || user.email === 'nithya@codedocs.in') {
      res.status(400).json({ success: false, message: 'Cannot suspend the root administrator account.' });
      return;
    }

    user.status = user.status === 'active' ? 'suspended' : 'active';
    await user.save();
    await recordActivity({
      actorId: req.user!._id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      actorRole: 'admin',
      action: user.status === 'suspended' ? 'Suspended user' : 'Reactivated user',
      category: 'users',
      targetType: 'User',
      targetId: user._id.toString(),
      targetName: user.name,
      details: `Account status changed to ${user.status}.`,
      request: req,
    });

    res.status(200).json({
      success: true,
      message: `User ${user.name} has been ${user.status}.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get language usage breakdown from MongoDB Atlas
 * @route   GET /api/admin/analytics
 * @access  Private / Admin Only
 */
export const getSystemAnalytics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const requestedDays = Number(req.query.days);
    const days = [7, 30, 90].includes(requestedDays) ? requestedDays : 30;
    const periodStart = new Date();
    periodStart.setUTCHours(0, 0, 0, 0);
    periodStart.setUTCDate(periodStart.getUTCDate() - days + 1);

    const [
      totalUsers,
      activeUsers,
      totalDocs,
      totalGroups,
      totalMessages,
      allTimeTokens,
      periodDocs,
      periodTokens,
      newUsers,
      languageBreakdown,
      docTypeBreakdown,
      dailyDocs,
      dailyUsers,
      topUsers,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', status: 'active' }),
      DocItem.countDocuments(),
      Group.countDocuments(),
      Message.countDocuments(),
      DocItem.aggregate([{ $group: { _id: null, total: { $sum: '$tokensUsed' } } }]),
      DocItem.countDocuments({ createdAt: { $gte: periodStart } }),
      DocItem.aggregate([
        { $match: { createdAt: { $gte: periodStart } } },
        { $group: { _id: null, total: { $sum: '$tokensUsed' } } },
      ]),
      User.countDocuments({ role: 'user', createdAt: { $gte: periodStart } }),
      DocItem.aggregate([
        { $group: { _id: '$language', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      DocItem.aggregate([
        { $group: { _id: '$docType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      DocItem.aggregate([
        { $match: { createdAt: { $gte: periodStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
            count: { $sum: 1 },
          },
        },
      ]),
      User.aggregate([
        { $match: { role: 'user', createdAt: { $gte: periodStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } },
            count: { $sum: 1 },
          },
        },
      ]),
      DocItem.aggregate([
        { $group: { _id: '$userId', documents: { $sum: 1 }, tokens: { $sum: '$tokensUsed' } } },
        { $sort: { documents: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        { $project: { _id: 0, name: '$user.name', email: '$user.email', documents: 1, tokens: 1 } },
      ]),
    ]);

    const docsByDay = new Map(dailyDocs.map((item) => [item._id, item.count]));
    const usersByDay = new Map(dailyUsers.map((item) => [item._id, item.count]));
    const activityTrends = Array.from({ length: days }, (_, index) => {
      const date = new Date(periodStart);
      date.setUTCDate(periodStart.getUTCDate() + index);
      const key = date.toISOString().slice(0, 10);
      return {
        date: key,
        label: days === 7
          ? new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(date)
          : `${date.getUTCMonth() + 1}/${date.getUTCDate()}`,
        documents: docsByDay.get(key) || 0,
        users: usersByDay.get(key) || 0,
      };
    });
    const allTimeTokenCount = allTimeTokens[0]?.total || 0;
    const totalLanguageDocs = languageBreakdown.reduce((sum, item) => sum + item.count, 0);

    res.status(200).json({
      success: true,
      days,
      stats: {
        totalUsers,
        activeUsers,
        newUsers,
        totalDocs,
        periodDocs,
        totalGroups,
        totalMessages,
        totalTokens: allTimeTokenCount,
        periodTokens: periodTokens[0]?.total || 0,
        averageDocsPerUser: totalUsers ? Math.round((totalDocs / totalUsers) * 10) / 10 : 0,
      },
      activityTrends,
      languageStats: languageBreakdown.map((item) => ({
        name: item._id || 'Unknown',
        docCount: item.count,
        percentage: totalLanguageDocs ? Math.round((item.count / totalLanguageDocs) * 100) : 0,
      })),
      docTypeStats: docTypeBreakdown.map((item) => ({
        name: item._id || 'Unknown',
        count: item.count,
      })),
      topUsers: topUsers.map((item) => ({
        name: item.name || 'Deleted account',
        email: item.email || '',
        documents: item.documents,
        tokens: item.tokens,
      })),
    });
  } catch (error) {
    console.error('Admin Analytics Error:', error);
    res.status(500).json({ success: false, message: 'Could not load platform analytics.' });
  }
};

export const getAllGroups = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const query: Record<string, unknown> = {};
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { category: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const groups = await Group.find(query)
      .populate('creatorId', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    const groupIds = groups.map((group) => group._id);
    const [messageCounts, latestMessages] = await Promise.all([
      Message.aggregate([
        { $match: { groupId: { $in: groupIds } } },
        { $group: { _id: '$groupId', count: { $sum: 1 } } },
      ]),
      Message.aggregate([
        { $match: { groupId: { $in: groupIds } } },
        { $sort: { createdAt: -1 } },
        { $group: { _id: '$groupId', text: { $first: '$text' }, createdAt: { $first: '$createdAt' } } },
      ]),
    ]);
    const messagesByGroup = new Map(messageCounts.map((item) => [item._id.toString(), item.count]));
    const latestByGroup = new Map(latestMessages.map((item) => [item._id.toString(), item]));

    res.status(200).json({
      success: true,
      count: groups.length,
      groups: groups.map((group) => {
        const creator = group.creatorId as unknown as { _id: { toString(): string }; name: string; email: string } | null;
        const latestMessage = latestByGroup.get(group._id.toString());
        return {
          id: group._id.toString(),
          name: group.name,
          description: group.description,
          category: group.category,
          slug: group.slug,
          memberCount: group.members.length,
          messageCount: messagesByGroup.get(group._id.toString()) || 0,
          createdAt: group.createdAt,
          creator: creator ? { id: creator._id.toString(), name: creator.name, email: creator.email } : null,
          latestMessage: latestMessage
            ? { text: latestMessage.text, createdAt: latestMessage.createdAt }
            : null,
        };
      }),
    });
  } catch (error) {
    console.error('Admin Groups Error:', error);
    res.status(500).json({ success: false, message: 'Could not load groups.' });
  }
};

export const deleteGroup = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const groupId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      res.status(400).json({ success: false, message: 'Invalid group ID.' });
      return;
    }

    const group = await Group.findById(groupId).select('name');
    if (!group) {
      res.status(404).json({ success: false, message: 'Group not found.' });
      return;
    }
    await Promise.all([
      Message.deleteMany({ groupId: group._id }),
      Group.deleteOne({ _id: group._id }),
    ]);
    await recordActivity({
      actorId: req.user!._id,
      actorName: req.user!.name,
      actorEmail: req.user!.email,
      actorRole: 'admin',
      action: 'Deleted group',
      category: 'groups',
      targetType: 'Group',
      targetId: group._id.toString(),
      targetName: group.name,
      details: 'Group and its messages were deleted.',
      request: req,
    });
    res.status(200).json({ success: true, message: `Group "${group.name}" and its messages were deleted.` });
  } catch (error) {
    console.error('Admin Delete Group Error:', error);
    res.status(500).json({ success: false, message: 'Could not delete the group.' });
  }
};

export const getActivityLogs = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const rawPage = Number(req.query.page);
    const rawLimit = Number(req.query.limit);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 10), 100) : 25;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const query: Record<string, unknown> = {};

    if (['auth', 'documents', 'users', 'groups', 'chat', 'system'].includes(category)) {
      query.category = category;
    }
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { actorName: { $regex: safeSearch, $options: 'i' } },
        { actorEmail: { $regex: safeSearch, $options: 'i' } },
        { action: { $regex: safeSearch, $options: 'i' } },
        { targetName: { $regex: safeSearch, $options: 'i' } },
        { details: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const [logs, total, lastDayCount] = await Promise.all([
      ActivityLog.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      ActivityLog.countDocuments(query),
      ActivityLog.countDocuments({ createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
    ]);

    res.status(200).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      lastDayCount,
      logs: logs.map((log) => ({
        id: log._id.toString(),
        actorName: log.actorName,
        actorEmail: log.actorEmail,
        actorRole: log.actorRole,
        action: log.action,
        category: log.category,
        targetType: log.targetType,
        targetId: log.targetId,
        targetName: log.targetName,
        details: log.details,
        ipAddress: log.ipAddress,
        createdAt: log.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Admin Activity Logs Error:', error);
    res.status(500).json({ success: false, message: 'Could not load activity logs.' });
  }
};
