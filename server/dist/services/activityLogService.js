"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordActivity = recordActivity;
const ActivityLog_1 = require("../models/ActivityLog");
async function recordActivity(input) {
    try {
        await ActivityLog_1.ActivityLog.create({
            actorId: input.actorId || null,
            actorName: input.actorName,
            actorEmail: input.actorEmail || '',
            actorRole: input.actorRole,
            action: input.action,
            category: input.category,
            targetType: input.targetType || '',
            targetId: input.targetId || '',
            targetName: input.targetName || '',
            details: input.details || '',
            ipAddress: input.request?.ip || input.request?.socket.remoteAddress || '',
        });
    }
    catch (error) {
        console.error('Activity audit write failed:', error);
    }
}
