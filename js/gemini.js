// Thin wrapper around the Google Gemini REST API.
// Every AI feature calls Gemini.generateJson(...) and gets a parsed JSON object back.
// Without an API key the app runs in demo mode and returns the caller's mock answer.
//
// Resilience rules (so the live demo does not get stuck):
// - model names are not hardcoded: we ask the API which models this key can use
//   (Google retires old models, so a fixed list breaks over time)
// - "thinking" is kept short, because long thinking makes answers slow
// - every request has a timeout; a slow or failing model is skipped and the next one is tried
// - an unparsable answer is retried once
// - the model that worked last is tried first next time

const Gemini = (() => {
  const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
  const TIMEOUT_MS = 40000;
  const LAST_GOOD_KEY = 'osa.lastGoodModel';
  const MODELS_CACHE_KEY = 'osa.modelsCache';

  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  // Models sometimes wrap JSON in ```json fences; strip them before parsing.
  function parseJson(text) {
    const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
    return JSON.parse(cleaned);
  }

  function versionOf(name) {
    const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : 0;
  }

  // Ask the API which text models this key can call, best candidates first.
  async function listModels(key) {
    const cached = JSON.parse(sessionStorage.getItem(MODELS_CACHE_KEY) || 'null');
    if (cached?.length) return cached;

    const response = await fetch(`${BASE}?pageSize=200`, { headers: { 'x-goog-api-key': key } });
    if (!response.ok) {
      const detail = await response.text();
      if (/API key not valid|API_KEY_INVALID/i.test(detail)) throw new Error('API anahtarı geçersiz. Ayarlar\'dan kontrol et.');
      throw new Error(`Model listesi alınamadı (${response.status}).`);
    }
    const data = await response.json();
    const names = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => m.name.replace('models/', ''))
      .filter((n) => n.startsWith('gemini') && n.includes('flash'))
      .filter((n) => !/(image|tts|audio|live|embedding|thinking|computer|robotics|exp)/.test(n));

    // Order: newest version first; stable before preview; full "flash" before "lite"; aliases last.
    const score = (n) =>
      versionOf(n) * 100 - (n.includes('preview') ? 10 : 0) - (n.includes('lite') ? 5 : 0) - (n.includes('latest') ? 50 : 0);
    names.sort((a, b) => score(b) - score(a));
    console.info('[Gemini] usable models:', names);
    sessionStorage.setItem(MODELS_CACHE_KEY, JSON.stringify(names));
    return names;
  }

  // Short thinking = fast answers. The parameter name differs per model generation.
  function thinkingConfigFor(model) {
    const v = versionOf(model);
    if (v >= 3) return { thinkingLevel: 'low' };
    if (v >= 2.5) return { thinkingBudget: 0 };
    return null;
  }

  // Errors that mean "this model cannot answer right now, try another one".
  class RetryableError extends Error {}

  async function callModel(model, key, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const started = performance.now();
    try {
      const response = await fetch(`${BASE}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const seconds = ((performance.now() - started) / 1000).toFixed(1);
      console.info(`[Gemini] ${model} -> ${response.status} (${seconds}s)`);

      if (!response.ok) {
        const detail = await response.text();
        if (/API key not valid|API_KEY_INVALID/i.test(detail)) throw new Error('API anahtarı geçersiz. Ayarlar\'dan kontrol et.');
        if (response.status === 400 && /thinking/i.test(detail)) throw new RetryableError('THINKING_UNSUPPORTED');
        if (response.status === 404 || response.status === 429 || response.status >= 500) {
          throw new RetryableError(`${model}: HTTP ${response.status}`);
        }
        throw new Error(`Gemini hatası (${response.status}): ${detail.slice(0, 200)}`);
      }

      const data = await response.json();
      const text = (data.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
      if (!text) throw new RetryableError(`${model}: boş yanıt`);
      try {
        return parseJson(text);
      } catch {
        throw new RetryableError(`${model}: JSON okunamadı`);
      }
    } catch (err) {
      if (err.name === 'AbortError') throw new RetryableError(`${model}: zaman aşımı`);
      if (err instanceof TypeError) throw new RetryableError(`${model}: ağ hatası`); // no internet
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

    let available = [];
    try {
      available = await listModels(key);
    } catch (err) {
      if (/geçersiz/.test(err.message)) throw err;
      console.warn('[Gemini]', err.message);
    }
    const preferred = [localStorage.getItem(LAST_GOOD_KEY), Settings.getModel()].filter(Boolean);
    const models = [...new Set([...preferred.filter((m) => !available.length || available.includes(m)), ...available])].slice(0, 5);
    if (!models.length) models.push(Settings.getModel() || 'gemini-flash-latest');

    const baseBody = {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })),
    };

    const problems = [];
    for (const model of models) {
      let thinking = thinkingConfigFor(model);
      for (let attempt = 1; attempt <= 3; attempt++) {
        const generationConfig = { responseMimeType: 'application/json', temperature: 0.3 };
        if (thinking) generationConfig.thinkingConfig = thinking;
        try {
          const result = await callModel(model, key, { ...baseBody, generationConfig });
          localStorage.setItem(LAST_GOOD_KEY, model);
          return result;
        } catch (err) {
          if (!(err instanceof RetryableError)) throw err;
          if (err.message === 'THINKING_UNSUPPORTED' && thinking) {
            thinking = null; // this model does not accept the setting; try again without it
            continue;
          }
          problems.push(err.message);
          if (!err.message.includes('JSON')) break; // other problems: go to next model
        }
      }
    }
    throw new Error(`Yapay zekâya ulaşılamadı (${problems.join('; ')}). Biraz bekleyip tekrar dene ya da Ayarlar'dan anahtarı silip demo moduna geç.`);
  }

  return { generateJson, listModels };
})();
