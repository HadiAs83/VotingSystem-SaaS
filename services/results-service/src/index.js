import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const PORT = process.env.PORT || 4004;
const CANDIDATE_SERVICE_URL = process.env.CANDIDATE_SERVICE_URL || 'http://candidate-service:4002';
const VOTING_SERVICE_URL = process.env.VOTING_SERVICE_URL || 'http://voting-service:4003';
const INTERNAL_KEY = process.env.INTERNAL_KEY || 'internal-dev-key';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'results-service' }));

app.get('/results', async (_req, res) => {
  try {
    const [candRes, tallyRes] = await Promise.all([
      fetch(`${CANDIDATE_SERVICE_URL}/candidates`),
      fetch(`${VOTING_SERVICE_URL}/internal/tally`, { headers: { 'x-internal-key': INTERNAL_KEY } }),
    ]);

    if (!candRes.ok || !tallyRes.ok) {
      return res.status(502).json({ error: 'ارتباط با سرویس‌های نامزد یا رأی‌گیری برقرار نشد' });
    }

    const { candidates } = await candRes.json();
    const { tally, totalBallots } = await tallyRes.json();

    const results = candidates
      .map((c) => ({
        id: c.id,
        name: c.name,
        party: c.party,
        votes: tally[c.id] || 0,
        percentage: totalBallots > 0 ? Math.round(((tally[c.id] || 0) / totalBallots) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.votes - a.votes);

    res.json({ results, totalBallots, updatedAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'خطای داخلی در محاسبه نتایج' });
  }
});

app.listen(PORT, () => console.log(`[results-service] listening on ${PORT}`));
