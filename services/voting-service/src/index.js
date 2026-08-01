import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import { v4 as uuid } from 'uuid';
import { JSONFilePreset } from 'lowdb/node';
import path from 'node:path';
import { requireAuth } from './auth-middleware.js';

const PORT = process.env.PORT || 4003;
const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'data', 'votes.json');
const CANDIDATE_SERVICE_URL = process.env.CANDIDATE_SERVICE_URL || 'http://candidate-service:4002';
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://auth-service:4001';
const INTERNAL_KEY = process.env.INTERNAL_KEY || 'internal-dev-key';

const app = express();
app.use(cors());
app.use(express.json());

// NOTE on design: `votedUserIds` tracks *who* has voted (to block double voting)
// completely separately from `ballots`, which only stores *what* was voted for.
// The two are never joined, which is what gives the ballot its secrecy.
const db = await JSONFilePreset(DB_PATH, { votedUserIds: [], ballots: [] });

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'voting-service' }));

app.post('/votes', requireAuth, async (req, res) => {
  const { candidateId } = req.body || {};
  const userId = req.user.sub;

  if (!candidateId) return res.status(400).json({ error: 'candidateId الزامی است' });

  if (db.data.votedUserIds.includes(userId)) {
    return res.status(409).json({ error: 'شما قبلاً رأی خود را ثبت کرده‌اید' });
  }

  // Validate candidate exists by asking candidate-service
  try {
    const candRes = await fetch(`${CANDIDATE_SERVICE_URL}/candidates/${candidateId}`);
    if (!candRes.ok) return res.status(400).json({ error: 'نامزد انتخاب‌شده معتبر نیست' });
  } catch {
    return res.status(502).json({ error: 'ارتباط با سرویس نامزدها برقرار نشد' });
  }

  // Record the ballot (anonymous) and mark the user as having voted (separately)
  db.data.ballots.push({ id: uuid(), candidateId, castAt: new Date().toISOString() });
  db.data.votedUserIds.push(userId);
  await db.write();

  // Tell auth-service this user has voted, so the frontend can reflect it on login
  try {
    await fetch(`${AUTH_SERVICE_URL}/internal/mark-voted/${userId}`, {
      method: 'POST',
      headers: { 'x-internal-key': INTERNAL_KEY },
    });
  } catch {
    // Non-fatal: the vote itself is already recorded and cannot be double-cast
    // because of votedUserIds, even if this notification fails.
    console.warn('[voting-service] could not notify auth-service of vote');
  }

  return res.status(201).json({ ok: true, message: 'رأی شما با موفقیت ثبت شد' });
});

app.get('/votes/status', requireAuth, (req, res) => {
  res.json({ hasVoted: db.data.votedUserIds.includes(req.user.sub) });
});

// --- Internal: aggregated tally, consumed by results-service ---
app.get('/internal/tally', (req, res) => {
  const internalKey = req.headers['x-internal-key'];
  if (internalKey !== INTERNAL_KEY) return res.status(403).json({ error: 'دسترسی داخلی غیرمجاز' });

  const tally = {};
  for (const ballot of db.data.ballots) {
    tally[ballot.candidateId] = (tally[ballot.candidateId] || 0) + 1;
  }
  res.json({ tally, totalBallots: db.data.ballots.length });
});

app.listen(PORT, () => console.log(`[voting-service] listening on ${PORT}`));
