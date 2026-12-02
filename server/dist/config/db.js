"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
/**
 * Connect to MongoDB Atlas
 */
const connectDB = async () => {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri || mongoUri.includes('<username>')) {
        throw new Error('MONGODB_URI is missing or still contains placeholder credentials.');
    }
    const conn = await mongoose_1.default.connect(mongoUri);
    console.log(`✅ [MongoDB Connected]: ${conn.connection.host}`);
};
exports.connectDB = connectDB;
