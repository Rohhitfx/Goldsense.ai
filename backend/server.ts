// server.ts — GoldSense AI Backend v2.0
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { initializeDatabase } from './src/config/database.js';
import { loadHistoricalData } from './src/services/marketService.js';
import { ensurePredictionData } from './src/services/pythonRunner.js';
import { initializeWebSocket } from './src/services/websocketService.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import marketRoutes from './src/routes/marketRoutes.js';
import predictionRoutes from './src/routes/predictionRoutes.js';
import tradeRoutes from './src/routes/tradeRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const httpServer = createServer(app);

// ── Middleware ──
const allowedOrigin =
  process.env.FRONTEND_URL || (process.env.NODE_ENV === 'production' ? true : 'http://localhost:5173');
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json());

// ── Health Check ──
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'goldsense-ai' });
});

// ── API Routes ──
app.use('/api/market', marketRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/trades', tradeRoutes);

// ── Legacy routes (backward compat) ──
app.get('/live-price', async (_req, res) => {
  const { getLivePrice } = await import('./src/services/marketService.js');
  res.json(await getLivePrice());
});
app.get('/prediction-data', (_req, res) => {
  import('./src/services/predictionService.js').then((s) => {
    const d = s.getPredictionData();
    d ? res.json(d) : res.status(404).json({ error: 'Not found' });
  });
});
app.get('/technical-analysis', async (_req, res) => {
  const m = await import('./src/services/marketService.js');
  const p = (await m.getLivePrice()).price;
  res.json(m.getTechnicalAnalysis(p));
});
app.get('/trading-signals', async (_req, res) => {
  const m = await import('./src/services/marketService.js');
  const p = (await m.getLivePrice()).price;
  res.json(m.getTradingSignals(m.getTechnicalAnalysis(p)));
});
app.get('/support-resistance', (_req, res) => {
  import('./src/services/predictionService.js').then((s) => {
    const d = s.getSupportResistance();
    d ? res.json(d) : res.status(404).json({ error: 'Not found' });
  });
});
app.get('/latest-prediction', (_req, res) => {
  import('./src/services/predictionService.js').then((s) => {
    const d = s.getLatestPrediction();
    d ? res.json(d) : res.status(404).json({ error: 'Not found' });
  });
});

// ── Serve Built Frontend (Production Single-Service) ──
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// ── Error handler ──
app.use(errorHandler);

// ── Startup ──
async function startServer() {
  console.log('🚀 Starting GoldSense AI Backend v2.0...');

  // 1. Initialize MySQL database (auto-create DB + tables)
  await initializeDatabase();

  // 2. Load historical CSV data into memory
  loadHistoricalData();

  // 3. Ensure Python model predictions exist (run if needed)
  ensurePredictionData().catch((e) => console.warn('⚠️ Python model:', e.message));

  // 4. Initialize WebSocket
  initializeWebSocket(httpServer);

  // 5. Start HTTP server
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Server running at http://0.0.0.0:${PORT}`);
    console.log(`🔌 WebSocket active on same port`);
    console.log(`📊 API: /api/market, /api/predictions, /api/trades`);
  });
}

startServer().catch(console.error);
