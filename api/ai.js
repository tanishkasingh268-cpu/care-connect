// Optional: set ANTHROPIC_API_KEY in Vercel project settings to turn on the real AI helper.
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
module.exports = async (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ enabled: !!key });
  if (req.method !== 'POST') return res.status(405).end();
  if (!key) return res.status(503).json({ error: 'AI not configured' });
  const prompt = String((req.body && req.body.prompt) || '').slice(0, 4000);
  if (!prompt) return res.status(400).json({ error: 'Missing prompt' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 400, messages: [{ role: 'user', content: prompt }] })
    });
    if (!r.ok) return res.status(502).json({ error: 'Upstream error' });
    const data = await r.json();
    const text = (data.content || []).map(b => b.text || '').join('');
    const m = text.match(/\{[\s\S]*\}/);
    return res.status(200).json({ result: m ? JSON.parse(m[0]) : null });
  } catch (e) {
    return res.status(502).json({ error: 'AI request failed' });
  }
};
