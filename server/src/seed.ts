import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User';
import { DocItem } from './models/Document';
import { Group } from './models/Group';

dotenv.config();

const sampleUsers = [
  {
    name: 'Sarah Chen',
    email: 'sarah.c@developer.io',
    password: 'Password123!',
    role: 'user',
    status: 'active',
    institution: 'Stanford University',
    bio: 'Distributed systems & compiler architecture researcher.',
  },
  {
    name: 'Marcus Brody',
    email: 'marcus.b@mit.edu',
    password: 'Password123!',
    role: 'user',
    status: 'active',
    institution: 'MIT CSAIL',
    bio: 'Full stack developer passionate about clean API docstrings.',
  },
  {
    name: 'Elena Rostova',
    email: 'elena@cloudscale.net',
    password: 'Password123!',
    role: 'user',
    status: 'active',
    institution: 'CloudScale Labs',
    bio: 'Backend architect working with TypeScript and Go.',
  },
  {
    name: 'Devon Patel',
    email: 'd.patel@developer.io',
    password: 'Password123!',
    role: 'user',
    status: 'suspended',
    institution: 'Berkeley EECS',
    bio: 'Open-source enthusiast.',
  },
];

async function seedDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('No MONGODB_URI found in server/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB Atlas for seeding...');

    // 1. Ensure Root Admin exists
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before seeding.');
    }

    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existingAdmin) {
      await User.create({
        name: 'Nithya (Administrator)',
        email: adminEmail.toLowerCase(),
        password: adminPassword,
        role: 'admin',
        status: 'active',
        institution: 'CodeDocs AI Core',
        bio: 'Lead System Administrator & Platform Lead',
      });
      console.log(`✅ Admin account created: ${adminEmail}`);
    } else {
      console.log(`ℹ️ Admin account already exists in Atlas: ${adminEmail}`);
    }

    // 2. Insert sample users if not already in database
    for (const u of sampleUsers) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        await User.create(u);
        console.log(`✅ User created: ${u.name} (${u.email})`);
      }
    }

    // 3. Insert sample Group
    const adminUser = await User.findOne({ role: 'admin' });
    if (adminUser) {
      const groupExists = await Group.findOne({ slug: 'full-stack-capstone' });
      if (!groupExists) {
        await Group.create({
          name: 'Full Stack Capstone 2026',
          slug: 'full-stack-capstone',
          description: 'Official academic research team for CodeDocs AI architecture.',
          category: 'Academic',
          creatorId: adminUser._id,
          members: [adminUser._id],
        });
        console.log('✅ Sample group created: Full Stack Capstone 2026');
      }
    }

    console.log('\n🎉 Seeding completed successfully! Check your MongoDB Atlas cluster.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
