import { JSONFilePreset } from 'lowdb/node';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'data', 'auth.json');

const defaultData = { users: [] };

export async function getDb() {
  const db = await JSONFilePreset(DB_PATH, defaultData);
  return db;
}

export async function seedAdmin() {
  const db = await getDb();
  const adminExists = db.data.users.some((u) => u.role === 'admin');
  if (!adminExists) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
    db.data.users.push({
      id: uuid(),
      nationalId: process.env.ADMIN_NATIONAL_ID || 'admin',
      fullName: 'مدیر سیستم',
      passwordHash,
      role: 'admin',
      hasVoted: false,
      createdAt: new Date().toISOString(),
    });
    await db.write();
    // eslint-disable-next-line no-console
    console.log('[auth-service] admin seeded -> nationalId:', process.env.ADMIN_NATIONAL_ID || 'admin');
  }
}
