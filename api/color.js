const palette = require('./palette.json');

function hexOf(value) {
  const hex = String(value || '').trim().toUpperCase();
  return /^#[0-9A-F]{6}$/.test(hex) ? hex : '';
}

function readJson(text) {
  const raw = String(text || '').trim().replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '').trim();
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end < start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch (err) {
    return null;
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST' });
    return;
  }
  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (err) { body = {}; }
  }
  const q = String(body.q || '').trim();
  if (!q) {
    res.status(400).json({ error: 'empty' });
    return;
  }
  const token = req.headers['x-vercel-oidc-token'];
  if (!token) {
    res.status(503).json({ error: 'no-model' });
    return;
  }
  const list = palette.map(color => (color.sold ? '판매' : '제작') + ' ' + color.ko + ' ' + color.en + ' ' + color.hex).join('\n');
  const system = [
    '네일 컬러를 고른다. 문장에서 원하는 색을 상황보다 먼저 읽는다.',
    '결혼식, 선물, 추천, 드레스는 색이 아니다. 버건디, 화이트처럼 색을 말하면 그 색을 고른다.',
    '판매 중인 색이 그 색이면 목록의 hex를 그대로 쓴다.',
    '말한 색이 목록에 없으면 그 색의 hex를 새로 만든다. 다른 계열의 판매 색으로 바꾸지 않는다.',
    'why는 왜 그 색인지 한국어 한 문장이다.',
    'JSON만 답한다. {"hex":"#RRGGBB","ko":"짧은 한글 이름","en":"short english name","why":"..."}',
    '색 목록:',
    list
  ].join('\n');
  let response;
  try {
    response = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4.1-mini',
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: q }
        ]
      })
    });
  } catch (err) {
    res.status(502).json({ error: 'model' });
    return;
  }
  if (!response.ok) {
    const detail = await response.text();
    console.error('gateway', response.status, detail.slice(0, 500));
    res.status(502).json({ error: 'model', status: response.status });
    return;
  }
  const data = await response.json();
  const picked = readJson(data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content);
  const hex = hexOf(picked && picked.hex);
  if (!picked || !hex) {
    res.status(502).json({ error: 'model' });
    return;
  }
  const known = palette.find(color => color.hex === hex);
  if (known) {
    res.status(200).json({
      en: known.en,
      ko: known.ko,
      hex: known.hex,
      sold: known.sold,
      why: String(picked.why || known.ko)
    });
    return;
  }
  res.status(200).json({
    en: String(picked.en || 'Custom').slice(0, 40),
    ko: String(picked.ko || '맞춤 색').slice(0, 40),
    hex: hex,
    sold: false,
    why: String(picked.why || '말한 색이 판매 색에 없어 그 색으로 만들었습니다.')
  });
};
