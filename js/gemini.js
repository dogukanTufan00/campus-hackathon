// Thin wrapper around the Google Gemini REST API.
// Every AI feature calls Gemini.generateJson(...) and gets a parsed JSON object back.
// Without an API key the app runs in demo mode and returns the caller's mock answer.

const Gemini = (() => {
  const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';
  const FALLBACK_MODELS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];

  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  // Models sometimes wrap JSON in ```json fences; strip them before parsing.
  function parseJson(text) {
    const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
    return JSON.parse(cleaned);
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

    const models = [...new Set([Settings.getModel(), ...FALLBACK_MODELS].filter(Boolean))];
    const body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      })),
      generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
    };

    let lastError = null;
    for (const model of models) {
      const response = await fetch(`${ENDPOINT}${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
      });

      if (response.status === 404) {
        lastError = new Error(`Model bulunamadı: ${model}`);
        continue; // try the next model name
      }
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Gemini hatası (${response.status}): ${detail.slice(0, 200)}`);
      }

      const data = await response.json();
      const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      if (!text) throw new Error('Gemini boş yanıt döndürdü.');
      return parseJson(text);
    }
    throw lastError || new Error('Hiçbir model çalışmadı.');
  }

  return { generateJson };
})();
