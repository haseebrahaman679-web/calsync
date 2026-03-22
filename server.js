const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.post('/api/search', async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'No query' });
  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: `You are a nutrition database. Return ONLY a JSON array of 4 food items. No markdown, no extra text. Each: {"name":"","description":"","cal_per_100g":0,"protein_per_100g":0,"carbs_per_100g":0,"fat_per_100g":0,"typical_serving_g":0,"serving_name":""}. Use real USDA-accurate data. Common American foods unless query is specific.`,
      messages: [{ role: 'user', content: query }]
    });
    const text = msg.content[0].text.replace(/```json|```/g, '').trim();
    res.json({ foods: JSON.parse(text) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Search failed' });
  }
});

app.get('/health', (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`CalSync on port ${PORT}`));
