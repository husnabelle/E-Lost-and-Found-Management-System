import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai-autofill', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as { imageDataUrl?: unknown } | undefined;
    const imageDataUrl = typeof body?.imageDataUrl === 'string' ? body.imageDataUrl : '';
    const match = imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);

    if (!match) {
      res.status(400).json({
        error: 'Please upload a valid JPG or PNG photo before running AI Photo Auto-fill.',
      });
      return;
    }

    const mimeType = match[1];
    const base64Data = match[2];

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: 'Identify this lost or found campus item for a university lost-and-found report. Choose the closest category from: Electronics, ID Card, Personal, Bottle & Tumbler, Keys & Lanyards, Bag & Wallet, Stationery & Books, Other. Suggest a concise verification question an owner can answer to prove ownership without giving away the answer.',
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a careful university campus lost-and-found assistant at Kolej Universiti Harapan (KUH). Never fabricate serial numbers or personal IDs. Keep titles concise and factual.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Short descriptive item title' },
              category: { type: Type.STRING, description: 'Matching CampusFind category' },
              colour: { type: Type.STRING, description: 'Primary visible colour' },
              brand: { type: Type.STRING, description: 'Visible brand or Unbranded' },
              description: { type: Type.STRING, description: 'Brief visual condition notes' },
              suggestedQuestion: {
                type: Type.STRING,
                description: 'Suggested ownership verification question',
              },
            },
            required: ['title', 'category', 'colour', 'brand', 'description', 'suggestedQuestion'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response returned from Gemini.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to analyze photo with Gemini.';
      console.error('Gemini autofill error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusFind server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
