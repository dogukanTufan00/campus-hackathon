// Thin wrapper around the Google Gemini REST API.
// Every AI feature calls Gemini.generateJson(...) and gets a parsed JSON object back.
// Without an API key the app runs in demo mode and returns the caller's mock answer.
//
// Resilience rules (so the live demo does not get stuck):
// - every request has a timeout; a slow model is abandoned and the next one is tried
// - 404 (model removed), 429 (rate limit) and 5xx (server busy) also move to the next model
// - an unparsable answer is retried once
// - the model that worked last is tried first next time

const Gemini = (() => {
  const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';
  const FALLBACK_MODELS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
  const TIMEOUT_MS = 30000;
  const LAST_GOOD_KEY = 'osa.lastGoodModel';

  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  // Models sometimes wrap JSON in ```json fences; strip them before parsing.
  function parseJson(text) {
    const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
    return JSON.parse(cleaned);
  }

  // Errors that mean "this model cannot answer right now, try another one".
  class RetryableError extends Error {}

  async function callModel(model, key, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const started = performance.now();
    try {
      const response = await fetch(`${ENDPOINT}${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const seconds = ((performance.now() - started) / 1000).toFixed(1);
      console.info(`[Gemini] ${model} -> ${response.status} (${seconds}s)`);

      if (response.status === 404 || response.status === 429 || response.status >= 500) {
        throw new RetryableError(`${model}: HTTP ${response.status}`);
      }
      if (!response.ok) {
        const detail = await response.text();
        if (/API key not valid|API_KEY_INVALID/i.test(detail)) {
          throw new Error('API anahtarı geçersiz. Ayarlar\'dan kontrol et.');
        }
        throw new Error(`Gemini hatası (${response.status}): ${detail.slice(0, 200)}`);
      }

      const data = await response.json();
      const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      if (!text) throw new RetryableError(`${model}: boş yanıt`);
      try {
        return parseJson(text);
      } catch {
        throw new RetryableError(`${model}: JSON okunamadı`);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.warn(`[Gemini] ${model} zaman aşımı (${TIMEOUT_MS / 1000}s)`);
        throw new RetryableError(`${model}: zaman aşımı`);
      }
      if (err instanceof TypeError) {
        // fetch itself failed: no internet or blocked request
        throw new RetryableError(`${model}: ağ hatası`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * @param {object} options
   * @param {string} options.system   instructions (role, rules, knowledge, output format)
   * @param {Array<{role:'user'|'assistant', text:string}>} options.messages conversation
   * @param {object|Function} options.mock answer used in demo mode
   */
  async function generateJson({ system, messages, mock }) {
    const key = Settings.getApiKey();
    if (!key) {
      await delay(800); // feels like a real call during the demo
      return typeof mock === 'function' ? mock() : mock;
    }

    const body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      })),
      generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
    };

    const models = [
      ...new Set([localStorage.getItem(LAST_GOOD_KEY), Settings.getModel(), ...FALLBACK_MODELS].filter(Boolean)),
    ];
    const problems = [];
    for (const model of models) {
      // Each model gets two tries: the second one only after an unreadable answer.
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const result = await callModel(model, key, body);
          localStorage.setItem(LAST_GOOD_KEY, model);
          return result;
        } catch (err) {
          if (!(err instanceof RetryableError)) throw err;
          problems.push(err.message);
          if (!err.message.includes('JSON')) break; // other problems: go to next model
        }
      }
    }
    throw new Error(`Yapay zekâya ulaşılamadı (${problems.join('; ')}). Biraz bekleyip tekrar dene ya da Ayarlar'dan anahtarı silip demo moduna geç.`);
  }

  return { generateJson };
})();
