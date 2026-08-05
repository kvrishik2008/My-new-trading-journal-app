import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini API lazily or when key is present
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing.');
    }
    return new GoogleGenAI({ apiKey });
  };

  // API Routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Trade Analysis API
  app.post('/api/analyze-trade', async (req, res) => {
    try {
      const trade = req.body;
      if (!trade) {
        return res.status(400).json({ error: 'Trade payload is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(200).json({
          analysis: {
            score: 85,
            strengths: ['Proper risk parameters set', 'Clear stop loss defined'],
            warnings: trade.followedRules === false ? ['Rules were not strictly followed - review setup validation.'] : [],
            psychologyFeedback: trade.emotionBeforeEntry ? `Noted feeling ${trade.emotionBeforeEntry}. Maintain emotional neutrality before execution.` : 'Keep recording emotions.',
            actionableAdvice: 'Ensure risk-to-reward ratio is maintained above 1:1.5 consistently.'
          },
          note: 'AI studio demo analysis (Add GEMINI_API_KEY secret for full Gemini AI live feedback)'
        });
      }

      const ai = getGeminiClient();
      const prompt = `You are an elite institutional trader and trade psychology coach. Analyze this logged trade and provide constructive feedback in JSON format.

Trade Data:
- Date: ${trade.date}
- Pair/Symbol: ${trade.symbol}
- Session: ${trade.marketSession}
- Market Bias: ${trade.marketBias}
- Direction: ${trade.direction}
- Entry Price: ${trade.entryPrice}, Stop Loss: ${trade.stopLoss}, Take Profit: ${trade.takeProfit}
- Risk %: ${trade.riskPercentage}%, Risk Amount: $${trade.riskAmount || 'N/A'}, Lot Size: ${trade.lotSize}
- R:R Ratio: ${trade.rrRatio}
- Setup Type: ${trade.setupType}
- Timeframe: ${trade.timeframe}
- Emotion Before Entry: ${trade.emotionBeforeEntry}
- Confidence Score: ${trade.confidenceScore}/10
- Was Setup Valid: ${trade.validSetup ? 'Yes' : 'No'}
- Followed Rules: ${trade.followedRules ? 'Yes' : 'No'}
- Psychological Triggers Present: ${JSON.stringify(trade.psychologyFlags || {})}
- Outcome: ${trade.result}
- P&L ($): ${trade.pnlAmount}, P&L (%): ${trade.pnlPercentage}%
- Lessons Learned: ${trade.lessonLearned || 'None logged'}
- Biggest Mistake: ${trade.biggestMistake || 'None logged'}
- Improvement Plan: ${trade.improvement || 'None logged'}
- Reflection Notes: ${trade.notes || 'None'}

Respond STRICTLY with valid JSON with the following structure (no markdown fences around JSON if possible, or clean JSON):
{
  "score": <number between 1 and 100 representing execution quality>,
  "strengths": [<string array of 2-3 specific things done well>],
  "warnings": [<string array of red flags or dangerous behaviors detected>],
  "psychologyFeedback": "<2 sentence psychological analysis of their state and decision making>",
  "actionableAdvice": "<2 concrete rules to apply for the next trade>"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);
      return res.json({ analysis: parsed });
    } catch (err: any) {
      console.error('Trade analysis error:', err);
      return res.status(500).json({ error: err.message || 'Failed to analyze trade' });
    }
  });

  // AI Journal Executive Summary
  app.post('/api/ai-journal-summary', async (req, res) => {
    try {
      const { trades } = req.body;
      if (!trades || !Array.isArray(trades)) {
        return res.status(400).json({ error: 'Trades array is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(200).json({
          summary: "Based on your logged trades, you maintain strong discipline when trading London sessions. Focus on sticking to setups with R:R > 1.5 and avoid revenge trades after a loss."
        });
      }

      const ai = getGeminiClient();
      const prompt = `Analyze these ${trades.length} recent trades from a trader's journal. Provide a 3-paragraph concise, encouraging executive performance summary highlighting win patterns, psychological pitfalls, and actionable steps to optimize equity curve.

Trades summary JSON: ${JSON.stringify(trades.slice(0, 15))}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return res.json({ summary: response.text });
    } catch (err: any) {
      console.error('Journal summary error:', err);
      return res.status(500).json({ error: err.message || 'Failed to generate summary' });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
