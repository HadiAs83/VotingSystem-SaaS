import express from 'express';
import cors from 'cors';
import { v4 as uuid } from 'uuid';
import { JSONFilePreset } from 'lowdb/node';
import path from 'node:path';
import { requireAuth, requireAdmin } from './auth-middleware.js';

const PORT = process.env.PORT || 4002;
const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'data', 'candidates.json');

const app = express();
app.use(cors());
app.use(express.json());

const db = await JSONFilePreset(DB_PATH, { candidates: [] });

async function seedCandidates() {
  if (db.data.candidates.length === 0) {
    db.data.candidates = [
      { id: uuid(), name: 'فهرست الف', party: 'ائتلاف توسعه', bio: 'محور برنامه: زیرساخت و اشتغال' },
      { id: uuid(), name: 'فهرست ب', party: 'جبهه اصلاحات', bio: 'محور برنامه: آموزش و سلامت' },
      { id: uuid(), name: 'فهرست ج', party: 'مستقل', bio: 'محور برنامه: شفافیت و حکمرانی محلی' },
    ];
    await db.write();
  }
}
await seedCandidates();

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'candidate-service' }));

// Public: list candidates
app.get('/candidates', (_req, res) => {
  res.json({ candidates: db.data.candidates });
});

app.get('/candidates/:id', (req, res) => {
  const candidate = db.data.candidates.find((c) => c.id === req.params.id);
  if (!candidate) return res.status(404).json({ error: 'نامزد یافت نشد' });
  res.json({ candidate });
});

// Admin only: add a candidate
app.post('/candidates', requireAuth, requireAdmin, async (req, res) => {
  const { name, party, bio } = req.body || {};
  if (!name) return res.status(400).json({ error: 'نام نامزد الزامی است' });
  const candidate = { id: uuid(), name, party: party || '', bio: bio || '' };
  db.data.candidates.push(candidate);
  await db.write();
  res.status(201).json({ candidate });
});

// Admin only: remove a candidate
app.delete('/candidates/:id', requireAuth, requireAdmin, async (req, res) => {
  const before = db.data.candidates.length;
  db.data.candidates = db.data.candidates.filter((c) => c.id !== req.params.id);
  if (db.data.candidates.length === before) {
    return res.status(404).json({ error: 'نامزد یافت نشد' });
  }
  await db.write();
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`[candidate-service] listening on ${PORT}`));
