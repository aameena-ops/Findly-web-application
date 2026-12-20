import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import type { CampusReport } from './src/types.ts';
import { GeminiServiceError, analyzeLostAndFoundMatches } from './server/geminiMatcher.ts';
import { analyzeLostAndFoundRuleBased } from './server/smartMatcher.ts';

const PORT = Number(process.env.PORT) || 3000;

function sanitizeReportForAI(raw: unknown): CampusReport | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' ? r.id.trim().slice(0, 32) : '';
  const type = r.type === 'lost' || r.type === 'found' ? r.type : null;
  const title = typeof r.title === 'string' ? r.title.trim().slice(0, 120) : '';
  const category = typeof r.category === 'string' ? r.category.trim().slice(0, 60) : '';
  const color = typeof r.color === 'string' ? r.color.trim().slice(0, 40) : '';
  const description = typeof r.description === 'string' ? r.description.trim().slice(0, 1500) : '';
  const location = typeof r.location === 'string' ? r.location.trim().slice(0, 120) : '';
  const date = typeof r.date === 'string' ? r.date.trim().slice(0, 20) : '';
  const holdingLocation =
    typeof r.holdingLocation === 'string' ? r.holdingLocation.trim().slice(0, 140) : undefined;

  if (!id || !type || !title || !description) return null;

  return {
    id,
    type,
    title,
    category,
    color,
    description,
    location,
    date,
    holdingLocation,
    status: type === 'found' ? 'Found' : 'Lost',
    visibility: 'campus',
    ownerUid: '',
    createdAt: '',
    updatedAt: '',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const useGemini = process.env.USE_GEMINI_AI === 'true';
    res.json({
      ok: true,
      service: 'FINDLY',
      matchingEngine: useGemini ? 'gemini-ai' : 'rule-based',
    });
  });

  app.post('/api/ai/match', async (req, res) => {
    try {
      const body = (req.body || {}) as {
        targetReport?: unknown;
        candidateReports?: unknown[];
        lostReports?: unknown[];
        foundReports?: unknown[];
      };

      const targetReport = sanitizeReportForAI(body.targetReport) ?? undefined;

      let lostReports: CampusReport[] = [];
      let foundReports: CampusReport[] = [];

      if (targetReport) {
        const candidates = Array.isArray(body.candidateReports)
          ? body.candidateReports
              .map(sanitizeReportForAI)
              .filter(
                (r): r is CampusReport => r !== null && r.type !== targetReport.type,
              )
              .slice(0, 40)
          : [];

        if (targetReport.type === 'lost') {
          lostReports = [targetReport];
          foundReports = candidates;
        } else {
          lostReports = candidates;
          foundReports = [targetReport];
        }
      } else {
        lostReports = Array.isArray(body.lostReports)
          ? body.lostReports
              .map(sanitizeReportForAI)
              .filter((r): r is CampusReport => r !== null && r.type === 'lost')
              .slice(0, 30)
          : [];
        foundReports = Array.isArray(body.foundReports)
          ? body.foundReports
              .map(sanitizeReportForAI)
              .filter((r): r is CampusReport => r !== null && r.type === 'found')
              .slice(0, 30)
          : [];
      }

      const useGemini = process.env.USE_GEMINI_AI === 'true';

      if (lostReports.length === 0 || foundReports.length === 0) {
        res.json({
          candidates: [],
          analyzedPairs: 0,
          matchingEngine: useGemini ? 'gemini-ai' : 'rule-based',
          message: 'No active opposite-type reports are currently in Firestore to compare.',
        });
        return;
      }

      const candidates = useGemini
        ? await analyzeLostAndFoundMatches(lostReports, foundReports, targetReport)
        : analyzeLostAndFoundRuleBased(lostReports, foundReports, targetReport);

      res.json({
        candidates,
        analyzedPairs: lostReports.length * foundReports.length,
        matchingEngine: useGemini ? 'gemini-ai' : 'rule-based',
      });
    } catch (err) {
      if (err instanceof GeminiServiceError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      const message = err instanceof Error ? err.message : 'Failed to run smart matching.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FINDLY server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FINDLY server:', err);
  process.exit(1);
});
