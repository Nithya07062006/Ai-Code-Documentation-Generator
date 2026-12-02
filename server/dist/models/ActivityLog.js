"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityLog = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ActivityLogSchema = new mongoose_1.Schema({
    actorId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorName: { type: String, required: true, maxlength: 100 },
    actorEmail: { type: String, default: '', maxlength: 200 },
    actorRole: { type: String, enum: ['user', 'admin', 'system'], required: true },
    action: { type: String, required: true, maxlength: 120 },
    category: {
        type: String,
        enum: ['auth', 'documents', 'users', 'groups', 'chat', 'system'],
        required: true,
        index: true,
    },
    targetType: { type: String, default: '', maxlength: 80 },
    targetId: { type: String, default: '', maxlength: 100 },
    targetName: { type: String, default: '', maxlength: 160 },
    details: { type: String, default: '', maxlength: 500 },
    ipAddress: { type: String, default: '', maxlength: 100 },
}, { timestamps: { createdAt: true, updatedAt: false } });
ActivityLogSchema.index({ createdAt: -1 });
ActivityLogSchema.index({ category: 1, createdAt: -1 });
exports.ActivityLog = mongoose_1.default.model('ActivityLog', ActivityLogSchema);
