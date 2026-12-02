"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const User_1 = require("./models/User");
const Group_1 = require("./models/Group");
const Document_1 = require("./models/Document");
dotenv_1.default.config();
async function viewDatabase() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error('❌ MONGODB_URI not found in server/.env');
        process.exit(1);
    }
    try {
        console.log('\n======================================================');
        console.log('📡 Connecting to MongoDB Atlas...');
        await mongoose_1.default.connect(uri);
        console.log(`✅ Connected to Database: [codedocs_ai] on [codedocscluster]`);
        console.log('======================================================\n');
        // 1. Fetch Users
        const users = await User_1.User.find().select('name email role status createdAt');
        console.log(`📁 COLLECTION: "users" (Total: ${users.length})`);
        console.log('------------------------------------------------------');
        console.table(users.map((u) => ({
            ID: u._id.toString().slice(-6),
            Name: u.name,
            Email: u.email,
            Role: u.role,
            Status: u.status,
            Created: new Date(u.createdAt).toLocaleDateString(),
        })));
        // 2. Fetch Groups
        const groups = await Group_1.Group.find().select('name slug category');
        console.log(`\n📁 COLLECTION: "groups" (Total: ${groups.length})`);
        console.log('------------------------------------------------------');
        console.table(groups.map((g) => ({
            ID: g._id.toString().slice(-6),
            Name: g.name,
            Slug: g.slug,
            Category: g.category,
        })));
        // 3. Fetch Documentation Items
        const docs = await Document_1.DocItem.find().select('title language docType tokensUsed');
        console.log(`\n📁 COLLECTION: "docitems" (Total: ${docs.length})`);
        console.log('------------------------------------------------------');
        if (docs.length === 0) {
            console.log('No documents generated yet. Generate your first doc in the UI!');
        }
        else {
            console.table(docs.map((d) => ({
                ID: d._id.toString().slice(-6),
                Title: d.title,
                Language: d.language,
                Type: d.docType,
                Tokens: d.tokensUsed,
            })));
        }
        console.log('\n======================================================\n');
        await mongoose_1.default.disconnect();
        process.exit(0);
    }
    catch (err) {
        console.error('❌ Failed to view database:', err.message);
        process.exit(1);
    }
}
viewDatabase();
