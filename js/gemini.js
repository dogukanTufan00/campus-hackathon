// Thin wrapper around the Google Gemini REST API.
// - Gemini.generateJson(...)      one request, parsed JSON answer back
// - Gemini.generateWithTools(...) the model may call our JavaScript tools (function calling)
//   in a loop before giving its final JSON answer
// Without an API key the app runs in demo mode and returns the caller's mock answer.
//
// Resilience rules (so the live demo does not get stuck):
// - model names are not hardcoded: we ask the API which models this key can use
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

  // Models sometimes wrap JSON in ```json fences or add a sentence around it.
  function parseJson(text) {
    const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start === -1 || end <= start) throw new Error('no JSON object');
      return JSON.parse(cleaned.slice(start, end + 1));
    }
  }

  function versionOf(name) {
    const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : 0;
  }

  // Ask the API which text models this key can call, best candidates first.
  async function listModels(key) {
    const cached = JSON.parse(sessionStorage.getItem(MODELS_CACHE_KEY) || 'null');
    if (cached?.length) return cached;

    const response = await fetch(`${BASE}?pageSize=200`, { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(10000) });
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

    // Order: "lite" first (measured: ~3 s vs ~32 s for full flash, good enough quality for our tasks),
    // then newest version; stable before preview; aliases last.
    const score = (n) =>
      (n.includes('lite') ? 1000 : 0) + versionOf(n) * 100 - (n.includes('preview') ? 10 : 0) - (n.includes('latest') ? 50 : 0);
    names.sort((a, b) => score(b) - score(a));
    console.info('[Gemini] usable models:', names);
    sessionStorage.setItem(MODELS_CACHE_KEY, JSON.stringify(names));
    return names;
  }

  async function modelOrder(key) {
    let available = [];
    try {
      available = await listModels(key);
    } catch (err) {
      if (/geçersiz/.test(err.message)) throw err;
      console.warn('[Gemini]', err.message);
    }
    // Only a model the user chose in Settings goes first. The last working model is NOT moved up:
    // after one rate-limit (429) on lite, a slow model would otherwise stay first for every request.
    const preferred = [Settings.getModel()].filter(Boolean);
    const models = [...new Set([...preferred.filter((m) => !available.length || available.includes(m)), ...available])].slice(0, 5);
    if (!models.length) models.push(Settings.getModel() || 'gemini-flash-latest');
    return models;
  }

  // Short thinking = fast answers. The parameter name differs per model generation.
  // fast = true: least possible thinking (used in the tool loop, where each step is a separate request).
  function thinkingConfigFor(model, fast = false) {
    const v = versionOf(model);
    if (v >= 3) return { thinkingLevel: fast ? 'minimal' : 'low' };
    if (v >= 2.5) return { thinkingBudget: 0 };
    return null;
  }

  // Errors that mean "this model cannot answer right now, try another one".
  class RetryableError extends Error {}

  // One HTTP call to one model. Returns the raw response JSON.
  async function postModel(model, key, body) {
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
        // 400/403 can be model-specific too (deprecated model, feature not supported): try the next model.
        if ([400, 403, 404, 429].includes(response.status) || response.status >= 500) {
          throw new RetryableError(`${model}: HTTP ${response.status}`);
        }
        throw new Error(`Gemini hatası (${response.status}): ${detail.slice(0, 200)}`);
      }
      return await response.json();
    } catch (err) {
      if (err.name === 'AbortError') throw new RetryableError(`${model}: zaman aşımı`);
      if (err instanceof TypeError) throw new RetryableError(`${model}: ağ hatası`); // no internet
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  // Calls postModel, and if the model rejects the thinking setting, retries once without it.
  async function postWithThinking(model, key, buildBody, state) {
    try {
      return await postModel(model, key, buildBody(state.thinking));
    } catch (err) {
      if (err.message === 'THINKING_UNSUPPORTED' && state.thinking) {
        state.thinking = null;
        return postModel(model, key, buildBody(null));
      }
      throw err;
    }
  }

  function answerText(data) {
    return (data.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
  }

  const toContents = (messages) =>
    messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] }));

  /**
   * Single request, JSON answer.
   * @param {{system:string, messages:Array<{role:string,text:string}>, mock:object|Function}} options
   */
  // images: optional [{ mimeType, data (base64) }] attached to the last user message (vision).
  async function generateJson({ system, messages, mock, images = [] }) {
    const key = Settings.getApiKey();
    if (!key) {
      await delay(800); // feels like a real call during the demo
      return typeof mock === 'function' ? mock() : mock;
    }

    const problems = [];
    const startedAt = Date.now();
    for (const model of await modelOrder(key)) {
      // Overall limit: never keep the user waiting more than ~60 s across all fallback models.
      if (Date.now() - startedAt > 60000) {
        problems.push('toplam süre aşıldı');
        break;
      }
      const state = { thinking: thinkingConfigFor(model) };
      const contents = toContents(messages);
      if (images.length) {
        contents[contents.length - 1].parts.push(...images.map((img) => ({ inlineData: { mimeType: img.mimeType, data: img.data } })));
      }
      const buildBody = (thinking) => ({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { responseMimeType: 'application/json', temperature: 0.3, ...(thinking ? { thinkingConfig: thinking } : {}) },
      });
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const text = answerText(await postWithThinking(model, key, buildBody, state));
          if (!text) throw new RetryableError(`${model}: boş yanıt`);
          let result;
          try {
            result = parseJson(text);
          } catch {
            throw new RetryableError(`${model}: JSON okunamadı`);
          }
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

  /**
   * Function calling loop: the model may call tools, we run them and send results back,
   * until the model writes its final JSON answer.
   * @param {object} options
   * @param {string} options.system
   * @param {Array<{role:string,text:string}>} options.messages
   * @param {Array} options.declarations tool descriptions (name, description, parameters)
   * @param {Object<string,Function>} options.handlers tool name -> JavaScript function
   * @param {Function} [options.onToolCall] called with (name, args, result) for the UI
   * @param {number} [options.maxSteps]
   */
  async function generateWithTools({ system, messages, declarations, handlers, onToolCall, maxSteps = 6, fast = false }) {
    const key = Settings.getApiKey();
    if (!key) throw new Error('generateWithTools needs an API key; use the mock path in demo mode.');

    const problems = [];
    const startedAt = Date.now();
    for (const model of await modelOrder(key)) {
      // Overall limit: never keep the user waiting more than ~60 s across all fallback models.
      if (Date.now() - startedAt > 60000) {
        problems.push('toplam süre aşıldı');
        break;
      }
      const state = { thinking: thinkingConfigFor(model, fast) };
      const contents = toContents(messages);
      // Note: JSON mode (responseMimeType) is not combined with tools, so the prompt asks for JSON.
      let lastStep = false;
      const buildBody = (thinking) => ({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        tools: [{ functionDeclarations: declarations }],
        // On the last step tools are switched off, so the model must write its answer.
        ...(lastStep ? { toolConfig: { functionCallingConfig: { mode: 'NONE' } } } : {}),
        generationConfig: { temperature: 0.2, ...(thinking ? { thinkingConfig: thinking } : {}) },
      });
      try {
        for (let step = 1; step <= maxSteps; step++) {
          lastStep = step === maxSteps;
          const data = await postWithThinking(model, key, buildBody, state);
          const content = data.candidates?.[0]?.content;
          const calls = (content?.parts || []).filter((p) => p.functionCall);

          if (calls.length) {
            contents.push(content); // send the model's turn back unchanged (keeps its thought signatures)
            const responses = calls.map(({ functionCall }) => {
              const handler = handlers[functionCall.name];
              const args = functionCall.args || {};
              const result = handler ? handler(args) : { error: `Bilinmeyen araç: ${functionCall.name}` };
              console.info(`[Tool] ${functionCall.name}`, args, result);
              onToolCall?.(functionCall.name, args, result);
              return { functionResponse: { name: functionCall.name, response: { result } } };
            });
            contents.push({ role: 'user', parts: responses });
            continue;
          }

          const text = answerText(data);
          if (!text) throw new RetryableError(`${model}: boş yanıt`);
          try {
            const result = parseJson(text);
            localStorage.setItem(LAST_GOOD_KEY, model);
            return result;
          } catch {
            throw new RetryableError(`${model}: JSON okunamadı`);
          }
        }
        throw new RetryableError(`${model}: çok fazla araç çağrısı`);
      } catch (err) {
        if (!(err instanceof RetryableError)) throw err;
        problems.push(err.message);
      }
    }
    throw new Error(`Araçlı yanıt alınamadı (${problems.join('; ')})`);
  }

  return { generateJson, generateWithTools, listModels };
})();
