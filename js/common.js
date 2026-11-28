// Shared helpers: settings (API key), top navigation bar, small UI utilities.

const Settings = (() => {
  const KEY = 'osa.apiKey';
  const MODEL = 'osa.model';
  return {
    getApiKey: () => localStorage.getItem(KEY) || '',
    setApiKey: (v) => (v ? localStorage.setItem(KEY, v.trim()) : localStorage.removeItem(KEY)),
    // Empty = choose automatically. The old default 'gemini-flash-latest' was slow, so it counts as empty.
    getModel: () => {
      const v = localStorage.getItem(MODEL) || '';
      return v === 'gemini-flash-latest' ? '' : v;
    },
    setModel: (v) => (v ? localStorage.setItem(MODEL, v.trim()) : localStorage.removeItem(MODEL)),
  };
})();

// Escape text before putting AI or user output into HTML (prevents HTML injection).
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Turns whatever the AI returned into a list of strings ("a" → ["a"], null → []).
function toList(value) {
  if (Array.isArray(value)) return value.map(String);
  return value ? [String(value)] : [];
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
}

function todayText() {
  return new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function toast(message, type = 'ok') {
  const el = document.createElement('div');
  const color = type === 'error' ? 'bg-red-600' : 'bg-slate-900';
  el.className = `fixed bottom-24 left-1/2 -translate-x-1/2 z-50 ${color} text-white text-sm px-4 py-2 rounded-xl shadow-lg`;
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

const PRIORITY_LABEL = { HIGH: 'Yüksek', MEDIUM: 'Orta', LOW: 'Düşük' };
const PRIORITY_CLASS = {
  HIGH: 'bg-red-100 text-red-700',
  MEDIUM: 'bg-amber-100 text-amber-700',
  LOW: 'bg-slate-100 text-slate-600',
};
const STATUS_LABEL = {
  PENDING: 'İncelemede',
  APPROVED: 'Onaylandı',
  REJECTED: 'Reddedildi',
  NEEDS_INFO: 'Eksik bilgi istendi',
  ROUTED: 'Havale edildi',
  ANSWERED: 'Cevaplandı',
};
const STATUS_CLASS = {
  PENDING: 'bg-blue-100 text-blue-700',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
  NEEDS_INFO: 'bg-amber-100 text-amber-700',
  ROUTED: 'bg-indigo-100 text-indigo-700',
  ANSWERED: 'bg-emerald-100 text-emerald-700',
};

function badge(text, cls) {
  return `<span class="inline-block text-xs font-medium px-2 py-0.5 rounded-full ${cls}">${esc(text)}</span>`;
}

// Renders the top bar with navigation and the settings dialog.
function renderHeader(active) {
  const links = [
    // [id, page, label, icon, short label for phones]
    ['student', 'student.html', 'Öğrenci', '🧑‍🎓', 'Öğrenci'],
    ['staff', 'staff.html', 'Öğrenci İşleri', '🗂️', 'İşler'],
    ['rectorate', 'rectorate.html', 'Rektörlük', '🏛️', 'Rektör'],
  ];
  const demo = !Settings.getApiKey();
  const header = document.createElement('header');
  header.className = 'sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200';
  header.innerHTML = `
    <div class="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
      <a href="index.html" class="flex items-center gap-2 font-bold text-slate-900 shrink-0" aria-label="KampüsAsist ana sayfa">
        <img src="assets/logo-mark.svg" alt="" class="w-7 h-7"><span class="hidden sm:inline">KampüsAsist</span>
      </a>
      <nav class="flex gap-1 text-sm min-w-0">
        ${links
          .map(
            ([id, href, label, icon, short]) =>
              `<a href="${href}" ${id === active ? 'aria-current="page"' : ''} class="px-2 sm:px-3 py-1.5 rounded-lg whitespace-nowrap ${
                id === active ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }"><span aria-hidden="true">${icon}</span> <span class="sm:hidden">${short}</span><span class="hidden sm:inline">${label}</span></a>`
          )
          .join('')}
      </nav>
      <button id="settingsBtn" title="${demo ? 'Demo modu: API anahtarı yok, hazır örnek yanıtlar kullanılıyor' : 'Gemini bağlı'}" class="ml-auto shrink-0 text-xs px-2.5 py-1.5 rounded-lg border ${
        demo ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-emerald-300 bg-emerald-50 text-emerald-700'
      }"><span class="hidden sm:inline">${demo ? 'Demo modu' : 'Gemini bağlı'} </span>⚙</button>
    </div>`;
  document.body.prepend(header);
  header.querySelector('#settingsBtn').addEventListener('click', openSettings);
}

function openSettings() {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4';
  overlay.innerHTML = `
    <div class="bg-white rounded-2xl p-5 w-full max-w-md space-y-3" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
      <h2 id="settingsTitle" class="font-semibold text-lg">Ayarlar</h2>
      <p class="text-sm text-slate-600">Gemini API anahtarını <a class="text-indigo-600 underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>'dan alabilirsin. Anahtar yalnızca bu tarayıcıda saklanır. Boş bırakırsan uygulama demo modunda örnek yanıtlarla çalışır.</p>
      <label class="block text-sm font-medium">API anahtarı
        <input id="apiKeyInput" type="password" class="mt-1 w-full border rounded-lg px-3 py-2" value="${esc(Settings.getApiKey())}" placeholder="AIza...">
      </label>
      <label class="block text-sm font-medium">Model
        <input id="modelInput" list="modelList" class="mt-1 w-full border rounded-lg px-3 py-2" value="${esc(Settings.getModel())}" placeholder="Boş = otomatik seç">
        <datalist id="modelList"></datalist>
      </label>
      <p id="modelInfo" class="text-xs text-slate-500"></p>
      <div class="flex gap-2 justify-between pt-2">
        <button id="resetData" class="text-xs text-red-600 underline">Tüm demo verisini sil</button>
        <div class="flex gap-2">
          <button id="cancelSettings" class="px-3 py-2 rounded-lg border">Vazgeç</button>
          <button id="saveSettings" class="px-3 py-2 rounded-lg bg-indigo-600 text-white">Kaydet</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  // Close with the button, the Escape key or a click on the dark background.
  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    document.getElementById('settingsBtn')?.focus();
  };
  const onKey = (e) => e.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', (e) => e.target === overlay && close());
  overlay.querySelector('#cancelSettings').onclick = close;
  overlay.querySelector('#apiKeyInput').focus();
  overlay.querySelector('#saveSettings').onclick = () => {
    // Gemini keys start with "AIza" and contain only plain characters; catch copy-paste mistakes early.
    const key = overlay.querySelector('#apiKeyInput').value.trim();
    if (key && !/^AIza[0-9A-Za-z_-]{20,}$/.test(key)) {
      toast('Bu bir Gemini API anahtarına benzemiyor ("AIza" ile başlamalı, boşluk içermemeli).', 'error');
      return;
    }
    Settings.setApiKey(key);
    Settings.setModel(overlay.querySelector('#modelInput').value);
    sessionStorage.removeItem('osa.modelsCache');
    localStorage.removeItem('osa.lastGoodModel');
    location.reload();
  };
  // Show which models this key can use (only on pages that load gemini.js).
  if (Settings.getApiKey() && typeof Gemini !== 'undefined') {
    const info = overlay.querySelector('#modelInfo');
    info.textContent = 'Kullanılabilir modeller alınıyor…';
    Gemini.listModels(Settings.getApiKey())
      .then((names) => {
        overlay.querySelector('#modelList').innerHTML = names.map((n) => `<option value="${esc(n)}">`).join('');
        const last = localStorage.getItem('osa.lastGoodModel');
        info.textContent = `${names.length} model bulundu.${last ? ' Son çalışan: ' + last : ''}`;
      })
      .catch((err) => (info.textContent = err.message));
  }
  overlay.querySelector('#resetData').onclick = () => {
    if (confirm('Tüm başvurular ve evraklar silinsin mi?')) {
      Store.clearAll();
      location.reload();
    }
  };
}

// Prints an official text (petition or letter). Uses a hidden iframe instead of a new window,
// so pop-up blockers cannot stop it. The browser's print dialog also offers "Save as PDF".
function printText(title, text) {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  doc.open();
  doc.write(`<html><head><title>${esc(title)}</title></head>
    <body style="font-family: 'Times New Roman', serif; max-width: 700px; margin: 40px auto; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${esc(text)}</body></html>`);
  doc.close();
  try {
    frame.contentWindow.focus();
    frame.contentWindow.print();
  } catch {
    toast('Yazdırma penceresi açılamadı.', 'error');
  }
  setTimeout(() => frame.remove(), 60000);
}
