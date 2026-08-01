import express from 'express';
import cors from 'cors';
import proxy from 'express-http-proxy';
import rateLimit from 'express-rate-limit';

const PORT = process.env.PORT || 4000;

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://auth-service:4001';
const CANDIDATE_SERVICE_URL = process.env.CANDIDATE_SERVICE_URL || 'http://candidate-service:4002';
const VOTING_SERVICE_URL = process.env.VOTING_SERVICE_URL || 'http://voting-service:4003';
const RESULTS_SERVICE_URL = process.env.RESULTS_SERVICE_URL || 'http://results-service:4004';

const app = express();
app.use(cors());

// Basic protection: limit how often any single client can hit the gateway.
// Voting itself is additionally protected by one-vote-per-account in voting-service.
const generalLimiter = rateLimit({ windowMs: 60 * 1000, max: 120 });
const voteLimiter = rateLimit({ windowMs: 60 * 1000, max: 10 });
app.use(generalLimiter);

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'api-gateway' }));

// Aggregated health check across all downstream services (useful for ops/monitoring)
app.get('/health/full', async (_req, res) => {
  const targets = {
    auth: AUTH_SERVICE_URL,
    candidates: CANDIDATE_SERVICE_URL,
    voting: VOTING_SERVICE_URL,
    results: RESULTS_SERVICE_URL,
  };
  const entries = await Promise.all(
    Object.entries(targets).map(async ([name, url]) => {
      try {
        const r = await fetch(`${url}/health`);
        return [name, r.ok ? 'up' : 'down'];
      } catch {
        return [name, 'unreachable'];
      }
    })
  );
  res.json(Object.fromEntries(entries));
});

// --- Routing table ---
// /api/auth/*        -> auth-service
// /api/candidates/*  -> candidate-service
// /api/votes/*       -> voting-service (rate-limited)
// /api/results       -> results-service

app.use(
  '/api/auth',
  proxy(AUTH_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace(/^\/api\/auth/, ''),
  })
);

app.use(
  '/api/candidates',
  proxy(CANDIDATE_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace(/^\/api/, ''),
  })
);

app.use(
  '/api/votes',
  voteLimiter,
  proxy(VOTING_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace(/^\/api/, ''),
  })
);

app.use(
  '/api/results',
  proxy(RESULTS_SERVICE_URL, {
    proxyReqPathResolver: (req) => req.originalUrl.replace(/^\/api/, ''),
  })
);

app.listen(PORT, () => console.log(`[api-gateway] listening on ${PORT}`));
