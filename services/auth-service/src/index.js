import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { getDb, seedAdmin } from './db.js';

const PORT = process.env.PORT || 4001;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const TOKEN_TTL = '2h';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'auth-service' }));

// --- Register a new voter ---
app.post('/register', async (req, res) => {
  const { nationalId, fullName, password } = req.body || {};
  if (!nationalId || !fullName || !password) {
    return res.status(400).json({ error: 'nationalId, fullName و password الزامی هستند' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'رمز عبور باید حداقل ۶ کاراکتر باشد' });
  }

  const db = await getDb();
  const exists = db.data.users.find((u) => u.nationalId === nationalId);
  if (exists) {
    return res.status(409).json({ error: 'این کد ملی قبلاً ثبت‌نام کرده است' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: uuid(),
    nationalId,
    fullName,
    passwordHash,
    role: 'voter',
    hasVoted: false,
    createdAt: new Date().toISOString(),
  };
  db.data.users.push(user);
  await db.write();

  return res.status(201).json({ id: user.id, nationalId, fullName, role: user.role });
});

// --- Login ---
app.post('/login', async (req, res) => {
  const { nationalId, password } = req.body || {};
  if (!nationalId || !password) {
    return res.status(400).json({ error: 'nationalId و password الزامی هستند' });
  }

  const db = await getDb();
  const user = db.data.users.find((u) => u.nationalId === nationalId);
  if (!user) return res.status(401).json({ error: 'کد ملی یا رمز عبور اشتباه است' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'کد ملی یا رمز عبور اشتباه است' });

  const token = jwt.sign(
    { sub: user.id, role: user.role, nationalId: user.nationalId, fullName: user.fullName },
    JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );

  return res.json({ token, user: { id: user.id, fullName: user.fullName, role: user.role, hasVoted: user.hasVoted } });
});

// --- Current user (requires bearer token) ---
app.get('/me', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'توکن ارسال نشده است' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return res.json({ user: payload });
  } catch {
    return res.status(401).json({ error: 'توکن نامعتبر یا منقضی شده است' });
  }
});

// --- Internal: mark a user as having voted (called by voting-service) ---
app.post('/internal/mark-voted/:userId', async (req, res) => {
  const internalKey = req.headers['x-internal-key'];
  if (internalKey !== (process.env.INTERNAL_KEY || 'internal-dev-key')) {
    return res.status(403).json({ error: 'دسترسی داخلی غیرمجاز' });
  }
  const db = await getDb();
  const user = db.data.users.find((u) => u.id === req.params.userId);
  if (!user) return res.status(404).json({ error: 'کاربر یافت نشد' });
  user.hasVoted = true;
  await db.write();
  return res.json({ ok: true });
});

seedAdmin().then(() => {
  app.listen(PORT, () => console.log(`[auth-service] listening on ${PORT}`));
});
