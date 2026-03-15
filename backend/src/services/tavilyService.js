const https = require('https');

const TAVILY_BASE_URL = 'https://api.tavily.com/search';

const INCLUDE_DOMAINS = [
  'saij.gob.ar',
  'infojus.gob.ar',
  'jurisprudencia.gob.ar',
  'csjn.gov.ar',
  'pjn.gov.ar',
  'eldial.com',
  'abogados.com.ar',
  'microjuris.com',
  'cnat.gov.ar',
  'infoleg.gob.ar',
  'mpf.gov.ar',
  'erreius.com',
  'laleyonline.com.ar',
];

async function tavilySearch(query) {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error('TAVILY_API_KEY no configurada');
  }

  const body = JSON.stringify({
    api_key: apiKey,
    query,
    max_results: 5,
    search_depth: 'advanced',
    include_answer: true,
    include_raw_content: false,
    include_domains: INCLUDE_DOMAINS,
  });

  return new Promise((resolve, reject) => {
    const url = new URL(TAVILY_BASE_URL);
    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode !== 200) {
            reject(new Error(`Tavily error ${res.statusCode}: ${parsed.message || data}`));
            return;
          }
          // Truncate content to keep token usage bounded (~400 chars ≈ 100 tokens per result)
          const results = (parsed.results || []).map((r) => ({
            title: r.title || '',
            url: r.url || '',
            content: (r.content || '').slice(0, 400),
            score: r.score || 0,
          }));
          resolve({
            answer: parsed.answer || null,
            results,
          });
        } catch (e) {
          reject(new Error(`Error parsing Tavily response: ${e.message}`));
        }
      });
    });

    req.on('error', (e) => reject(new Error(`Tavily request failed: ${e.message}`)));
    req.write(body);
    req.end();
  });
}

module.exports = { tavilySearch };
