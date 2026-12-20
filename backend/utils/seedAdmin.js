import bcrypt from 'bcryptjs';
import { validateEnv, env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import User from '../models/User.js';
import BusinessSettings from '../models/BusinessSettings.js';

const DEFAULT_ACCOUNTS = [
  {
    name: 'System Owner',
    email: process.env.SEED_ADMIN_EMAIL || 'admin@urbanroast.example.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
    role: 'owner',
  },
  {
    name: 'Store Manager',
    email: process.env.SEED_MANAGER_EMAIL || 'manager@urbanroast.example.com',
    password: process.env.SEED_MANAGER_PASSWORD || 'Manager@12345',
    role: 'manager',
  },
  {
    name: 'POS Cashier',
    email: process.env.SEED_CASHIER_EMAIL || 'cashier@urbanroast.example.com',
    password: process.env.SEED_CASHIER_PASSWORD || 'Cashier@12345',
    role: 'cashier',
  },
  {
    name: 'Kitchen Staff',
    email: process.env.SEED_KITCHEN_EMAIL || 'kitchen@urbanroast.example.com',
    password: process.env.SEED_KITCHEN_PASSWORD || 'Kitchen@12345',
    role: 'kitchen',
  },
];

async function seed() {
  validateEnv();
  await connectDatabase(env.mongoUri);

  for (const acc of DEFAULT_ACCOUNTS) {
    const existing = await User.findOne({ email: acc.email });
    if (!existing) {
      const passwordHash = await bcrypt.hash(acc.password, 12);
      await User.create({
        businessId: 'default-business',
        name: acc.name,
        email: acc.email,
        passwordHash,
        role: acc.role,
        isActive: true,
      });
      console.log(`[SEED] Created ${acc.role} account: ${acc.email} / ${acc.password}`);
    } else {
      console.log(`[SEED] ${acc.role} account already exists: ${acc.email}`);
    }
  }

  await BusinessSettings.findOneAndUpdate(
    { businessId: 'default-business' },
    { $setOnInsert: { businessId: 'default-business' } },
    { upsert: true, new: true }
  );

  await disconnectDatabase();
  console.log('[SEED] Done.');
}

seed().catch((err) => {
  console.error('[SEED] Error:', err);
  process.exit(1);
});
