// Voice assistant (owner: Salih). Task description: docs/GOREV_SESLI_ASISTAN.md
// 🎤 speech-to-text with the browser's SpeechRecognition, 🔊 text-to-speech with speechSynthesis.
// No libraries. If the browser lacks an API, its button is simply not shown.

(() => {
  const slot = document.getElementById('voiceSlot');
  if (!slot) return;

  const VOICE_KEY = 'osa.voiceOn';
  const LANGS = { tr: 'tr-TR', en: 'en-US', ar: 'ar-SA', de: 'de-DE', fr: 'fr-FR', ru: 'ru-RU', es: 'es-ES', fa: 'fa-IR', az: 'az-AZ' };
  const toLocale = (code) => LANGS[(code || 'tr').slice(0, 2).toLowerCase()] || code || 'tr-TR';

  const btnBase = 'shrink-0 w-10 sm:w-12 rounded-xl border bg-white text-lg sm:text-xl grid place-items-center transition';
  const notify = (msg) => (typeof toast === 'function' ? toast(msg, 'error') : console.warn(msg));

  // ---------- 🔊 read answers aloud ----------
  const synth = window.speechSynthesis;
  if (synth && window.SpeechSynthesisUtterance) {
    let voiceOn = localStorage.getItem(VOICE_KEY) === '1';
    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    const paintSpeak = () => {
      speakBtn.textContent = voiceOn ? '🔊' : '🔈';
      speakBtn.title = voiceOn ? 'Sesli okuma açık (kapatmak için bas)' : 'Sesli okuma kapalı (açmak için bas)';
      speakBtn.setAttribute('aria-pressed', String(voiceOn));
      speakBtn.setAttribute('aria-label', 'Cevapları sesli oku');
      speakBtn.className = `${btnBase} ${voiceOn ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300'}`;
    };
    speakBtn.onclick = () => {
      voiceOn = !voiceOn;
      localStorage.setItem(VOICE_KEY, voiceOn ? '1' : '0');
      if (!voiceOn) synth.cancel();
      paintSpeak();
    };
    paintSpeak();
    slot.appendChild(speakBtn);

    // Some browsers load the voice list asynchronously.
    let voices = synth.getVoices();
    synth.onvoiceschanged = () => { voices = synth.getVoices(); };

    document.addEventListener('assistant:reply', (e) => {
      synth.cancel(); // a new answer stops the previous one
      if (!voiceOn) return;
      const text = (e.detail?.text || '').trim();
      if (!text) return;
      const lang = toLocale(e.detail?.language);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const match = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(lang.slice(0, 2)));
      if (match) u.voice = match;
      u.rate = 1.05;
      synth.speak(u);
    });
  }

  // ---------- 🎤 speak the question ----------
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return; // e.g. Firefox: no mic button, page still works

  const input = document.getElementById('chatInput');
  const micBtn = document.createElement('button');
  micBtn.type = 'button';
  micBtn.textContent = '🎤';
  micBtn.title = 'Konuşarak sor';
  micBtn.setAttribute('aria-label', 'Konuşarak sor');
  const idleClass = `${btnBase} border-slate-300 hover:border-indigo-400`;
  const liveClass = `${btnBase} border-red-400 bg-red-50 animate-pulse`;
  micBtn.className = idleClass;
  slot.prepend(micBtn);

  let rec = null;
  let listening = false;
  let finalText = '';
  let heard = false; // true once speech was recognized in this session
  const placeholder = input?.placeholder || '';

  function stopUi() {
    listening = false;
    micBtn.className = idleClass;
    micBtn.title = 'Konuşarak sor';
    if (input) input.placeholder = placeholder;
  }

  function start() {
    synth?.cancel(); // do not record the assistant's own voice
    rec = new Recognition();
    // Listen in the language of the conversation (student.js keeps it in currentLanguage); default Turkish.
    rec.lang = toLocale(typeof currentLanguage === 'string' ? currentLanguage : 'tr');
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    finalText = '';
    heard = false;

    rec.onresult = (e) => {
      heard = true;
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interim += t;
      }
      if (input) input.value = (finalText + interim).trim();
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        notify('Mikrofon izni verilmedi. Adres çubuğundaki kilit simgesinden izin verebilirsin.');
      } else if (e.error === 'no-speech') {
        notify('Ses algılanmadı, tekrar dene.');
      } else if (e.error !== 'aborted') {
        notify(`Ses tanıma hatası: ${e.error}`);
      }
    };
    rec.onend = () => {
      const text = heard ? (finalText || input?.value || '').trim() : '';
      // Also send when the user stopped early and only an interim result reached the input box.
      const shouldSend = listening && text;
      stopUi();
      if (shouldSend && typeof send === 'function') {
        if (input) input.value = '';
        send(text);
      }
    };

    try {
      rec.start();
      listening = true;
      micBtn.className = liveClass;
      micBtn.title = 'Dinliyorum… durdurmak için bas';
      if (input) input.placeholder = 'Dinliyorum…';
    } catch (err) {
      stopUi();
      notify('Mikrofon başlatılamadı.');
    }
  }

  micBtn.onclick = () => {
    if (listening && rec) rec.stop(); // ends and sends what was heard
    else start();
  };
})();
