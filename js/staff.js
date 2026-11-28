// Student affairs panel: AI-sorted inbox, the clerk makes the final decision.

renderHeader('staff');

let activeFilter = 'PENDING';
const PRIORITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const DECISION_LABEL = { APPROVE: 'Onay öneriliyor', REJECT: 'Ret öneriliyor', NEEDS_INFO: 'Eksik bilgi öneriliyor' };
const DECISION_CLASS = { APPROVE: 'text-emerald-700', REJECT: 'text-red-700', NEEDS_INFO: 'text-amber-700' };

function renderStats(apps) {
  const count = (fn) => apps.filter(fn).length;
  const tiles = [
    ['Bekleyen', count((a) => a.status === 'PENDING')],
    ['Yüksek öncelik', count((a) => a.status === 'PENDING' && a.priority === 'HIGH')],
    ['Onaylanan', count((a) => a.status === 'APPROVED')],
    ['Toplam', apps.length],
  ];
  document.getElementById('stats').innerHTML = tiles
    .map(([label, value]) => `<div class="bg-white border rounded-2xl p-4"><div class="text-2xl font-bold">${value}</div><div class="text-xs text-slate-500">${label}</div></div>`)
    .join('');
}

function renderFilters() {
  const filters = [['PENDING', 'Bekleyen'], ['NEEDS_INFO', 'Eksik bilgi'], ['APPROVED', 'Onaylanan'], ['REJECTED', 'Reddedilen'], ['ALL', 'Tümü']];
  const el = document.getElementById('filters');
  el.innerHTML = filters
    .map(([id, label]) => `<button data-f="${id}" class="px-3 py-1.5 rounded-lg ${id === activeFilter ? 'bg-indigo-600 text-white' : 'bg-white border'}">${label}</button>`)
    .join('');
  el.querySelectorAll('button').forEach((b) => (b.onclick = () => { activeFilter = b.dataset.f; render(); }));
}

function appCard(a) {
  return `
  <details class="bg-white border rounded-2xl p-4 text-sm" data-id="${a.id}">
    <summary class="cursor-pointer list-none space-y-1">
      <div class="flex items-center gap-2 flex-wrap">
        ${badge(PRIORITY_LABEL[a.priority] || a.priority, PRIORITY_CLASS[a.priority] || '')}
        <span class="font-semibold">${esc(a.typeName)}</span>
        ${badge(STATUS_LABEL[a.status], STATUS_CLASS[a.status])}
        ${a.eligible === false ? badge('✗ Şartlar sağlanmıyor', 'bg-red-100 text-red-700') : ''}
        ${a.attachment ? DocumentCheck.overallBadge(a.attachment.verification?.overall) : ''}
        ${a.language && a.language !== 'tr' ? badge('🌐 ' + a.language.toUpperCase(), 'bg-sky-100 text-sky-700') : ''}
        <span class="text-slate-400 ml-auto text-xs">${esc(a.reference)} · ${formatDate(a.createdAt)}</span>
      </div>
      <p>🤖 ${esc(a.summary)}</p>
      <p class="text-xs text-slate-500">${esc(a.student?.name)} · ${esc(a.student?.studentNo)} · ${esc(a.student?.department)} · <span class="text-indigo-600 font-medium">İncele ▾</span></p>
    </summary>
    <div class="mt-3 space-y-3 border-t pt-3">
      <div class="grid sm:grid-cols-2 gap-3">
        <div class="bg-slate-50 rounded-lg p-3">
          <div class="font-medium">Yapay zekâ ön kontrolü (${esc(a.article)})</div>
          <p class="${a.eligible === false ? 'text-red-700' : 'text-emerald-700'}">${a.eligible === false ? '✗ Şartlar sağlanmıyor' : '✓ Şartlar sağlanıyor'}</p>
          <p class="text-slate-600">${esc(a.eligibilityReason)}</p>
        </div>
        <div class="bg-slate-50 rounded-lg p-3">
          <div class="font-medium">Önerilen karar</div>
          <p class="${DECISION_CLASS[a.suggestedDecision] || ''}">${esc(DECISION_LABEL[a.suggestedDecision] || a.suggestedDecision)}</p>
          <p class="text-slate-600">${esc(a.suggestedReason)}</p>
          <p class="text-xs text-slate-500 mt-1">Karar mercii: ${esc(a.decidedBy)}</p>
        </div>
      </div>
      ${a.requiredDocs?.length ? `<p><span class="font-medium">Beklenen ekler:</span> ${a.requiredDocs.map(esc).join(', ')}</p>` : ''}
      ${
        a.attachment
          ? `<div class="bg-slate-50 rounded-lg p-3"><div class="font-medium mb-2">📎 Ek belge: yapay zekâ ön incelemesi</div>${DocumentCheck.renderResult(a.attachment.verification, a.attachment.thumb)}</div>`
          : a.requiredDocs?.length
          ? '<p class="text-amber-700">📎 Öğrenci belge eklemedi.</p>'
          : ''
      }
      <details><summary class="cursor-pointer text-indigo-600">Dilekçe metnini göster</summary>
        <pre class="whitespace-pre-wrap font-serif bg-slate-50 rounded-lg p-3 mt-2">${esc(a.text)}</pre>
      </details>
      <label class="block font-medium">Öğrenciye yanıt
        <textarea class="reply mt-1 w-full border rounded-lg p-2 font-normal" rows="4">${esc(a.staffReply || '')}</textarea>
      </label>
      <div class="flex gap-2 flex-wrap">
        <button class="draftBtn px-3 py-2 rounded-lg border">🤖 Yanıt taslağı yaz</button>
        <button class="act px-3 py-2 rounded-lg bg-emerald-600 text-white" data-s="APPROVED">Onayla</button>
        <button class="act px-3 py-2 rounded-lg bg-amber-700 text-white" data-s="NEEDS_INFO">Eksik bilgi iste</button>
        <button class="act px-3 py-2 rounded-lg bg-red-600 text-white" data-s="REJECTED">Reddet</button>
      </div>
    </div>
  </details>`;
}

async function draftReply(app, decision, textarea, card) {
  // While drafting, all buttons are locked so a half-written placeholder can never be saved.
  const buttons = card.querySelectorAll('button');
  buttons.forEach((b) => (b.disabled = true));
  textarea.disabled = true;
  textarea.placeholder = 'Taslak yazılıyor…';
  const decisionText = { APPROVED: 'onaylandı', REJECTED: 'reddedildi', NEEDS_INFO: 'eksik bilgi/belge nedeniyle bekletiliyor' }[decision];
  try {
    const result = await Gemini.generateJson({
      system: `Sen ${UNIVERSITY_NAME} öğrenci işleri personelinin yardımcısısın. Öğrenciye gönderilecek kısa, kibar ve resmî bir yanıt yaz.
Başvurunun dayandığı yönetmelik maddesine atıf yap ve öğrencinin bir sonraki adımını açıkça söyle.
Yönetmelik: ${REGULATION_TEXT}
Takvim: ${ACADEMIC_CALENDAR}
YALNIZCA {"reply": "metin"} döndür.`,
      messages: [{ role: 'user', text: `Başvuru: ${JSON.stringify({ tür: app.typeName, özet: app.summary, madde: app.article, uygunluk: app.eligibilityReason, öneri: app.suggestedReason, belge: app.attachment?.verification?.overall || 'yok' })}\nPersonelin kararı: ${decisionText}.\nYanıtı öğrencinin dilinde yaz (dil kodu: ${app.language || 'tr'}); Türkçe değilse sonuna kısa Türkçe özetini ekle.` }],
      mock: {
        reply: decision === 'REJECTED'
          ? `Sayın ${app.student?.name}, ${app.reference} numaralı başvurunuz (${app.typeName}) ${app.article} uyarınca değerlendirilmiş ve uygun görülmemiştir. Gerekçe: ${app.suggestedReason} Sorularınız için öğrenci işleri ile iletişime geçebilirsiniz.`
          : decision === 'NEEDS_INFO'
          ? `Sayın ${app.student?.name}, ${app.reference} numaralı başvurunuzun değerlendirilebilmesi için ${(app.requiredDocs || []).join(', ') || 'eksik belgelerinizi'} 3 iş günü içinde öğrenci işlerine iletmeniz gerekmektedir.`
          : `Sayın ${app.student?.name}, ${app.reference} numaralı başvurunuz (${app.typeName}) ${app.article} uyarınca uygun bulunmuş ve karar için ilgili kurula (${app.decidedBy}) iletilmiştir. Sonuç size ayrıca bildirilecektir.`,
      },
    });
    if (!result?.reply) throw new Error('Yapay zekâ boş yanıt döndürdü, tekrar dene.');
    textarea.value = String(result.reply);
    textarea.dataset.draftFor = decision; // remember which decision this draft was written for
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    buttons.forEach((b) => (b.disabled = false));
    textarea.disabled = false;
    textarea.placeholder = '';
  }
}

function bindCard(el, app) {
  const textarea = el.querySelector('.reply');
  const suggested = { APPROVE: 'APPROVED', REJECT: 'REJECTED', NEEDS_INFO: 'NEEDS_INFO' }[app.suggestedDecision] || 'APPROVED';
  el.querySelector('.draftBtn').onclick = () => draftReply(app, suggested, textarea, el);
  el.querySelectorAll('.act').forEach((btn) => {
    btn.onclick = () => {
      const reply = textarea.value.trim();
      if (!reply) {
        toast('Önce öğrenciye yanıt yaz ya da "Yanıt taslağı yaz"a bas.', 'error');
        textarea.focus();
        return;
      }
      // The AI draft follows the suggested decision; if the clerk decides differently, the text must match.
      const draftFor = textarea.dataset.draftFor;
      if (draftFor && draftFor !== btn.dataset.s) {
        if (confirm(`Taslak "${STATUS_LABEL[draftFor]}" kararına göre yazıldı ama sen "${STATUS_LABEL[btn.dataset.s]}" seçtin.\n\nTamam: taslağı bu karara göre yeniden yaz.\nİptal: metni olduğu gibi bırak (düzenleyip tekrar basabilirsin).`)) {
          draftReply(app, btn.dataset.s, textarea, el);
        } else {
          delete textarea.dataset.draftFor; // the clerk owns the text now; next click saves it
        }
        return;
      }
      if (btn.dataset.s === 'REJECTED' && !confirm(`${app.reference} reddedilsin mi?`)) return;
      Store.updateApplication(app.id, { status: btn.dataset.s, staffReply: reply, decidedAt: new Date().toISOString() });
      delete unsavedDrafts[app.id];
      toast(`${app.reference}: ${STATUS_LABEL[btn.dataset.s]}`);
      render();
    };
  });
}

// Replies typed (or drafted) in other cards are kept when the list is re-drawn.
const unsavedDrafts = {};

function render() {
  const openIds = [...document.querySelectorAll('#list details[data-id][open]')].map((d) => d.dataset.id);
  document.querySelectorAll('#list details[data-id]').forEach((d) => {
    const t = d.querySelector('.reply');
    if (t && t.value.trim()) unsavedDrafts[d.dataset.id] = { value: t.value, draftFor: t.dataset.draftFor };
  });
  const apps = Store.listApplications();
  renderStats(apps);
  renderFilters();
  const shown = apps
    .filter((a) => activeFilter === 'ALL' || a.status === activeFilter)
    .sort((x, y) => (PRIORITY_ORDER[x.priority] ?? 3) - (PRIORITY_ORDER[y.priority] ?? 3));
  const list = document.getElementById('list');
  if (!shown.length) {
    list.innerHTML = '<p class="text-sm text-slate-500">Bu filtrede başvuru yok. Öğrenci ekranından başvuru gönderebilir ya da örnek başvuruları yükleyebilirsin.</p>';
    return;
  }
  list.innerHTML = shown.map(appCard).join('');
  list.querySelectorAll('[data-id]').forEach((el) => {
    if (openIds.includes(el.dataset.id)) el.open = true; // keep cards the clerk had open
    const saved = unsavedDrafts[el.dataset.id];
    const app = shown.find((a) => a.id === el.dataset.id);
    if (saved && app.status === 'PENDING') {
      el.querySelector('.reply').value = saved.value;
      if (saved.draftFor) el.querySelector('.reply').dataset.draftFor = saved.draftFor;
    }
    bindCard(el, shown.find((a) => a.id === el.dataset.id));
  });
  if (typeof refreshStatsPanel === 'function') refreshStatsPanel();
}

// Sample applications are marked so loading them again replaces them instead of duplicating.
function loadSamples() {
  Store.removeApplications((a) => a.sample);
  // Older, already decided applications first (for statistics), then the open ones to work on.
  [...SAMPLE_HISTORY].reverse().forEach((a) => Store.addApplication({ ...a, sample: true }));
  SAMPLE_APPLICATIONS.forEach((a) => Store.addApplication({ ...a, sample: true }));
}

document.getElementById('loadSamples').onclick = () => {
  const decidedSamples = Store.listApplications().filter((a) => a.sample && a.status !== 'PENDING').length;
  if (decidedSamples && !confirm(`Örnek başvurular sıfırlanacak; örneklerde verdiğin ${decidedSamples} karar silinecek. Devam edilsin mi?`)) return;
  loadSamples();
  toast('Örnek başvurular yüklendi');
  render();
};

// First visit: show sample data so the panel is never empty in a demo.
if (!localStorage.getItem('osa.samplesSeeded')) {
  localStorage.setItem('osa.samplesSeeded', '1');
  if (!Store.listApplications().some((a) => a.sample)) loadSamples();
}

render();
