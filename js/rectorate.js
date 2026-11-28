// Rectorate module: incoming document triage (summary, routing, urgency, reply draft)
// and turning short notes into an official letter.

renderHeader('rectorate');

// ---------- Tabs ----------
function showTab(name) {
  ['incoming', 'letter', 'registry'].forEach((t) => document.getElementById(`${t}Tab`).classList.toggle('hidden', t !== name));
  document.querySelectorAll('.tab').forEach((b) => {
    b.className = `tab px-3 py-1.5 rounded-lg ${b.dataset.tab === name ? 'bg-indigo-600 text-white' : 'bg-white border'}`;
  });
  if (name === 'registry') renderRegistry();
}
document.querySelectorAll('.tab').forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));

// ---------- Sample documents ----------
const sampleSelect = document.getElementById('sampleSelect');
SAMPLE_DOCUMENTS.forEach((d, i) => sampleSelect.insertAdjacentHTML('beforeend', `<option value="${i}">${esc(d.label)}</option>`));
sampleSelect.onchange = () => {
  const d = SAMPLE_DOCUMENTS[sampleSelect.value];
  if (!d) return;
  document.getElementById('docSender').value = d.sender;
  document.getElementById('docSubject').value = d.subject;
  document.getElementById('docBody').value = d.body;
  document.getElementById('analysis').innerHTML = ''; // old result belongs to the previous document
};

// ---------- Incoming document analysis ----------
// Demo-mode rules (used only without an API key): keyword routing, so custom text is still handled sensibly.
// Matches words only at the start of a word ("not" must not match "noter"). JavaScript's \b does not
// understand Turkish letters, so the word boundary is written by hand.
const word = (alternatives) => new RegExp(`(?:^|[^a-zçğıöşü])(${alternatives})`);
// Order matters: specific units first, the broad "öğrenci" rule last.
const ROUTING_RULES = [
  [word('arıza|klima|elektrik|kısa devre|tesisat|onarım'), 'Yapı İşleri ve Teknik Daire Başkanlığı', 'Teknik arıza', 'HIGH'],
  [word('erasmus|uluslararası|yabancı uyruklu|değişim programı|exchange'), 'Uluslararası İlişkiler Ofisi', 'Uluslararası işlemler', 'MEDIUM'],
  [word('dava|mahkeme|hukuk|noter|sözleşme|itiraz|yasal yol'), 'Hukuk Müşavirliği', 'Hukuki işlem', 'HIGH'],
  [word('bütçe|ödenek|harcama|satın alma|ihale'), 'Strateji Geliştirme Daire Başkanlığı', 'Mali işler', 'MEDIUM'],
  [word('burs'), 'Sağlık, Kültür ve Spor Daire Başkanlığı', 'Bilgi talebi (burs)', 'HIGH'],
  [word('izin|personel|atama|kadro'), 'Personel Daire Başkanlığı', 'Personel işlemi', 'LOW'],
  [word('bilgi işlem|internet|e-posta|yazılım|sunucu|siber'), 'Bilgi İşlem Daire Başkanlığı', 'Bilişim', 'MEDIUM'],
  [word('kütüphane|yayın|kitap'), 'Kütüphane ve Dokümantasyon Daire Başkanlığı', 'Kütüphane', 'LOW'],
  [word('öğrenci|kayıt|not belgesi|notu|diploma|mezun'), 'Öğrenci İşleri Daire Başkanlığı', 'Öğrenci işlemleri', 'MEDIUM'],
];

// Finds the reply deadline: a date written next to "en geç" / "kadar", otherwise none.
function findDeadline(text) {
  const re = /(\d{2})\.(\d{2})\.(\d{4})/g;
  let m;
  while ((m = re.exec(text))) {
    const around = text.slice(Math.max(0, m.index - 20), m.index + 40).toLocaleLowerCase('tr');
    if (/(en geç|kadar|son gün|son tarih)/.test(around)) return `${m[3]}-${m[2]}-${m[1]}`;
  }
  return null;
}

// Upper authorities get "arz ederim", others "rica ederim" (official correspondence rule).
function closingFor(sender) {
  return /(bakanlı|yök|yükseköğretim kurulu|valilik|cumhurbaşkanlığı)/i.test(sender) ? 'arz ederim' : 'rica ederim';
}

function mockAnalysis(doc) {
  const t = `${doc.subject} ${doc.body}`.toLocaleLowerCase('tr');
  // The subject line decides first; the body is used only if the subject gives no hint.
  const subject = (doc.subject || '').toLocaleLowerCase('tr');
  const rule = ROUTING_RULES.find(([re]) => re.test(subject)) || ROUTING_RULES.find(([re]) => re.test(t));
  const [, routeTo, category, urgency] = rule || [null, 'Genel Sekreterlik', 'Genel yazışma', 'MEDIUM'];
  const deadline = findDeadline(doc.body);
  // "İlgi" is the incoming letter's own date; dates of meetings etc. inside the text are not used.
  const refDate = (doc.body.match(/(\d{2}\.\d{2}\.\d{4}) tarihli (?:ve [^ ]+ sayılı )?yazı/) || [])[1] || '...';
  // Summary: first sentence of the body (what is actually asked), not just the subject line.
  const firstSentence = doc.body.replace(/^İlgi:[^\n]*\n+/i, '').split(/(?<=[.!?])\s/)[0].trim();
  const actions = ['Evrakı ilgili birime havale et'];
  if (deadline) actions.push('Son tarihi takvime ekle ve 3 gün önce hatırlat');
  actions.push('Birimden dönüş gelince cevap yazısını gönder');
  return {
    summary: `${doc.sender || 'Gönderen'} (${doc.subject || 'konu belirtilmemiş'}): ${firstSentence.length > 220 ? firstSentence.slice(0, 220) + '…' : firstSentence}`,
    category,
    routeTo,
    routeReason: rule ? `Evrakta "${(subject.match(rule[0]) || t.match(rule[0]))[1]}" geçiyor; bu konu ${routeTo} görev alanında.` : 'Belirgin bir birim eşleşmesi yok; genel koordinasyon için Genel Sekreterliğe.',
    urgency,
    deadline,
    actions,
    draftReply: `T.C.\n${UNIVERSITY_NAME.toLocaleUpperCase('tr')} REKTÖRLÜĞÜ\nGenel Sekreterlik\n\nSayı  : ...\nKonu  : ${doc.subject}\n\n${(doc.sender || '...').toLocaleUpperCase('tr')}\n\nİlgi  : ${refDate} tarihli yazınız.\n\nİlgi yazı ile talep edilen husus Üniversitemiz ${routeTo} tarafından incelenmektedir. Sonuç ayrıca bildirilecektir.\n\nBilgilerinizi ${closingFor(doc.sender || '')}.\n\n                                   Genel Sekreter`,
  };
}

// Builds a demo letter from the user's own notes (so typed notes are reflected).
function mockLetter(to, notes) {
  const lines = notes.split('\n').map((l) => l.replace(/^\s*([-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean);
  const cap = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  // Subject: first note, shortened to a title (without request words like "duyurulsun").
  const subject = lines[0] ? cap(lines[0].replace(/\s+(duyurulsun|yapılsın|bildirilsin|katılsın)\.?$/i, '')).slice(0, 80) : 'Bilgilendirme';
  // Notes that already ask for an announcement are not repeated by the closing sentence.
  const body = lines
    .filter((l) => !/^(öğrencilere |personele |birimlere )?(duyurulsun|bildirilsin)\.?$/i.test(l))
    .map((l) => cap(l).replace(/\.$/, ''))
    .join('. ');
  return {
    subject,
    text: `T.C.\n${UNIVERSITY_NAME.toLocaleUpperCase('tr')} REKTÖRLÜĞÜ\nGenel Sekreterlik\n\nSayı  : ...\nKonu  : ${subject}\n\n${(to || 'İLGİLİ BİRİMLERE').toLocaleUpperCase('tr')}\n\n${body}. Konunun ilgili personele duyurulması hususunda;\n\nBilgilerinizi ve gereğini ${closingFor(to || '')}.\n\n                                   Genel Sekreter`,
  };
}

// The AI may return unexpected values; make them safe before showing them.
function normalizeAnalysis(r) {
  const urgency = ['HIGH', 'MEDIUM', 'LOW'].includes(String(r.urgency).toUpperCase()) ? String(r.urgency).toUpperCase() : 'MEDIUM';
  const deadline = /^\d{4}-\d{2}-\d{2}$/.test(String(r.deadline)) && !isNaN(new Date(r.deadline)) ? r.deadline : null;
  return {
    ...r,
    urgency,
    deadline,
    routeTo: UNITS.includes(r.routeTo) ? r.routeTo : 'Genel Sekreterlik',
    category: r.category || 'Genel yazışma',
    actions: toList(r.actions),
    draftReply: String(r.draftReply ?? ''),
  };
}

function analysisCard(doc, r, saved) {
  return `
  <div class="bg-white border-2 border-indigo-200 rounded-2xl p-4 space-y-3 text-sm">
    <div class="flex gap-2 flex-wrap items-center">
      <span class="font-semibold">🤖 Yapay zekâ önerisi</span>
      ${badge(PRIORITY_LABEL[r.urgency] + ' aciliyet', PRIORITY_CLASS[r.urgency])}
      ${badge(r.category, 'bg-slate-100 text-slate-700')}
      ${r.deadline ? badge('Son tarih: ' + new Date(r.deadline).toLocaleDateString('tr-TR'), 'bg-red-50 text-red-700') : ''}
      ${r.deadline && new Date(r.deadline) < new Date(new Date().toDateString()) ? badge('Süresi geçmiş!', 'bg-red-600 text-white') : ''}
    </div>
    <p>${esc(r.summary)}</p>
    <label class="block font-medium">Havale edilecek birim
      <select class="routeSelect mt-1 w-full border rounded-lg px-3 py-2 font-normal" ${saved ? 'disabled' : ''}>
        ${UNITS.map((u) => `<option ${u === r.routeTo ? 'selected' : ''}>${esc(u)}</option>`).join('')}
      </select>
    </label>
    <p class="routeReason text-slate-500">Gerekçe: ${esc(r.routeReason)}</p>
    ${r.actions?.length ? `<div><span class="font-medium">Yapılacaklar:</span><ul class="list-disc ml-5">${r.actions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}
    <label class="block font-medium">Cevap yazısı taslağı
      <textarea class="draft mt-1 w-full border rounded-lg p-3 font-serif font-normal" rows="12">${esc(r.draftReply)}</textarea>
    </label>
    <div class="flex gap-2 flex-wrap">
      <button class="saveBtn px-4 py-2 rounded-lg ${saved ? 'bg-emerald-600' : 'bg-indigo-600'} text-white font-medium" ${saved ? 'disabled' : ''}>${saved ? 'Kaydedildi' : 'Onayla ve havale et'}</button>
      <button class="printBtn px-4 py-2 rounded-lg border">Yazdır / PDF</button>
    </div>
  </div>`;
}

document.getElementById('analyzeBtn').onclick = async () => {
  const doc = {
    sender: document.getElementById('docSender').value.trim(),
    subject: document.getElementById('docSubject').value.trim(),
    body: document.getElementById('docBody').value.trim(),
  };
  if (!doc.body) return toast('Evrak metni boş olamaz', 'error');
  const out = document.getElementById('analysis');
  out.innerHTML = '<p class="text-sm text-slate-500 animate-pulse">Evrak inceleniyor…</p>';
  try {
    const r = await Gemini.generateJson({
      system: `Sen ${UNIVERSITY_NAME} Rektörlüğü genel evrak biriminde çalışan bir memurun yapay zekâ yardımcısısın.
Bugün: ${todayText()}.
Gelen evrakı oku ve şunları çıkar: tek cümlelik özet, kategori, havale edilecek birim (yalnızca şu listeden: ${JSON.stringify(UNITS)}), gerekçe, aciliyet (HIGH/MEDIUM/LOW), varsa cevap için son tarih (YYYY-MM-DD, yoksa null), yapılacaklar listesi.
Ayrıca Resmî Yazışmalarda Uygulanacak Usul ve Esaslar'a uygun bir cevap yazısı taslağı hazırla (T.C., kurum adı, Sayı, Konu, muhatap, İlgi, metin, "arz ederim/rica ederim", imza yeri). Bilmediğin sayı ve isimler için "..." kullan.
YALNIZCA şu JSON'u döndür: {"summary":"","category":"","routeTo":"","routeReason":"","urgency":"","deadline":null,"actions":[],"draftReply":""}`,
      messages: [{ role: 'user', text: `Gönderen: ${doc.sender}\nKonu: ${doc.subject}\n\n${doc.body}` }],
      mock: () => mockAnalysis(doc),
    });
    showAnalysis(out, doc, normalizeAnalysis(r));
  } catch (err) {
    out.innerHTML = '';
    toast(err.message, 'error');
  }
};

function showAnalysis(out, doc, r) {
  out.innerHTML = analysisCard(doc, r, false);
  // If the clerk picks another unit, the reason and the reply draft follow the new unit.
  // Only the letter body (after the "Konu" line) is changed, never the letterhead.
  let currentUnit = r.routeTo;
  out.querySelector('.routeSelect').onchange = (e) => {
    const next = e.target.value;
    const draft = out.querySelector('.draft');
    const cut = draft.value.indexOf('Konu');
    if (currentUnit && cut !== -1) {
      draft.value = draft.value.slice(0, cut) + draft.value.slice(cut).split(currentUnit).join(next);
    }
    out.querySelector('.routeReason').textContent = `Gerekçe: Birim memur tarafından "${next}" olarak değiştirildi (yapay zekâ önerisi: ${r.routeTo}).`;
    currentUnit = next;
  };
  out.querySelector('.printBtn').onclick = () => printText(doc.subject, out.querySelector('.draft').value);
  out.querySelector('.saveBtn').onclick = () => {
    const saved = Store.addDocument({
      ...doc,
      ...r,
      routeTo: out.querySelector('.routeSelect').value,
      routeReason: out.querySelector('.routeReason').textContent.replace(/^Gerekçe: /, ''),
      draftReply: out.querySelector('.draft').value,
    });
    toast(`Kaydedildi ve havale edildi: ${saved.reference}`);
    out.innerHTML = analysisCard(doc, saved, true);
    out.querySelector('.printBtn').onclick = () => printText(doc.subject, out.querySelector('.draft').value);
  };
}


// ---------- Scan a paper document: the AI reads the photo and fills the form ----------
// Draws a clearly marked SAMPLE official letter (the lab-failure sample) as an image for the demo.
function sampleLetterImage() {
  const d = SAMPLE_DOCUMENTS[1];
  const words = d.body.split(' ');
  const lines = [];
  let line = '';
  words.forEach((w) => {
    if ((line + ' ' + w).length > 62) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  });
  lines.push(line);
  const body = lines.map((l, i) => `<text x="80" y="${420 + i * 34}">${esc(l)}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="1100" viewBox="0 0 820 1100">
    <rect width="820" height="1100" fill="#fffef9"/>
    <text x="410" y="560" font-size="120" fill="#e11d48" fill-opacity="0.08" text-anchor="middle" transform="rotate(-30 410 560)" font-family="Arial" font-weight="700">ÖRNEKTİR</text>
    <g font-family="Times New Roman, serif" font-size="22" fill="#111">
      <text x="410" y="80" text-anchor="middle" font-weight="700">T.C.</text>
      <text x="410" y="112" text-anchor="middle" font-weight="700">ÖRNEK ÜNİVERSİTESİ</text>
      <text x="410" y="144" text-anchor="middle" font-weight="700">${esc(d.sender.toLocaleUpperCase('tr'))}</text>
      <text x="80" y="220">Sayı  : E-12345678-010-2026/417</text>
      <text x="600" y="220">25.11.2026</text>
      <text x="80" y="256">Konu  : ${esc(d.subject)}</text>
      <text x="410" y="340" text-anchor="middle" font-weight="700">REKTÖRLÜK MAKAMINA</text>
      ${body}
      <text x="560" y="${460 + lines.length * 34}">Dekan (Örnek)</text>
      <text x="560" y="${494 + lines.length * 34}">e-imzalıdır</text>
      <text x="80" y="${600 + lines.length * 34}">Ek: Arıza tespit tutanağı (1 sayfa)</text>
    </g>
    <text x="410" y="1060" font-size="16" fill="#e11d48" text-anchor="middle" font-family="Arial">KampüsAsist demosu için hazırlanmış ÖRNEK evraktır, geçerliliği yoktur.</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function scanDocument(getImage) {
  const out = document.getElementById('scanResult');
  const controls = [document.getElementById('sampleScanBtn'), document.getElementById('scanInput')];
  controls.forEach((c) => (c.disabled = true));
  out.innerHTML = '<span class="animate-pulse text-slate-500">Yapay zekâ evrakı okuyor…</span>';
  try {
    const image = await getImage();
    out.innerHTML = `<div class="flex gap-3 items-center"><img src="${image.thumb}" class="w-20 rounded border"><span class="animate-pulse text-slate-500">Yapay zekâ evrakı okuyor…</span></div>`;
    const sample = SAMPLE_DOCUMENTS[1];
    const r = await Gemini.generateJson({
      system: `Sen bir rektörlük evrak memurunun yardımcısısın. Görseldeki resmî yazıyı oku (OCR) ve alanlara ayır.
Okuyamadığın kısmı uydurma, boş bırak. Metni kelimesi kelimesine aktar, düzeltme yapma.
YALNIZCA şu JSON'u döndür: {"sender": "gönderen kurum/birim", "subject": "Konu satırı", "date": "GG.AA.YYYY veya null", "number": "Sayı veya null", "body": "yazının gövde metni", "attachments": ["Ek: ..."]}`,
      messages: [{ role: 'user', text: 'Bu taranmış resmî yazıyı oku.' }],
      images: [{ mimeType: image.mimeType, data: image.data }],
      mock: {
        sender: sample.sender,
        subject: sample.subject,
        date: '25.11.2026',
        number: 'E-12345678-010-2026/417',
        body: sample.body,
        attachments: ['Arıza tespit tutanağı (1 sayfa)'],
      },
    });
    const attachments = toList(r.attachments);
    const ref = r.date ? `İlgi: ${r.date} tarihli ${r.number ? 've ' + r.number + ' sayılı ' : ''}yazı.\n\n` : '';
    document.getElementById('docSender').value = r.sender || '';
    document.getElementById('docSubject').value = r.subject || '';
    document.getElementById('docBody').value =
      `${ref}${r.body || ''}${attachments.length ? '\n\n' + attachments.map((a) => (a.startsWith('Ek') ? a : `Ek: ${a}`)).join('\n') : ''}`;
    document.getElementById('analysis').innerHTML = '';
    out.innerHTML = `
      <div class="flex gap-3 items-start">
        <img src="${image.thumb}" alt="Taranan evrak" class="w-20 rounded border shrink-0">
        <div class="text-xs space-y-1">
          <div>${badge('✅ Evrak okundu, form dolduruldu', 'bg-emerald-100 text-emerald-700')}</div>
          <div class="text-slate-600">${esc(r.sender || '-')} · ${esc(r.date || 'tarih okunamadı')} · Sayı: ${esc(r.number || '-')}</div>
          ${attachments.length ? `<div>📎 Ekler: ${attachments.map(esc).join(', ')}</div>` : '<div class="text-slate-500">Ek bulunamadı.</div>'}
          <div class="text-slate-500">Metni kontrol et, sonra "Yapay zekâ ile işle"ye bas.</div>
        </div>
      </div>`;
  } catch (err) {
    out.innerHTML = '';
    toast(err.message, 'error');
  } finally {
    controls.forEach((c) => (c.disabled = false));
  }
}

document.getElementById('scanInput').onchange = (e) =>
  e.target.files[0] && scanDocument(() => DocumentCheck.fromFile(e.target.files[0]));
document.getElementById('sampleScanBtn').onclick = () => scanDocument(() => DocumentCheck.prepareImage(sampleLetterImage()));

// ---------- Notes -> official letter ----------
document.getElementById('letterBtn').onclick = async () => {
  const to = document.getElementById('letterTo').value.trim();
  const notes = document.getElementById('letterNotes').value.trim();
  if (!notes) return toast('Önce notlarını yaz', 'error');
  const out = document.getElementById('letterResult');
  out.innerHTML = '<p class="text-sm text-slate-500 animate-pulse">Taslak yazılıyor…</p>';
  try {
    const r = await Gemini.generateJson({
      system: `Sen ${UNIVERSITY_NAME} Rektörlüğü için resmî yazı hazırlayan bir yardımcısın. Bugün: ${todayText()}.
Verilen notlardan Resmî Yazışmalarda Uygulanacak Usul ve Esaslar'a uygun, kısa ve net bir resmî yazı yaz (T.C., kurum adı, Sayı, Konu, muhatap, metin, üst makama "arz ederim", ast/eş makama "rica ederim", imza yeri). Bilinmeyenler için "..." kullan.
YALNIZCA {"subject":"", "text":""} döndür.`,
      messages: [{ role: 'user', text: `Muhatap: ${to || 'belirtilmedi'}\nNotlar:\n${notes}` }],
      mock: () => mockLetter(to, notes),
    });
    out.innerHTML = `
      <div class="bg-white border-2 border-indigo-200 rounded-2xl p-4 space-y-2 text-sm">
        <div class="font-semibold">Konu: ${esc(r.subject)}</div>
        <textarea class="letter w-full border rounded-lg p-3 font-serif" rows="14">${esc(r.text)}</textarea>
        <button class="printBtn px-4 py-2 rounded-lg border">Yazdır / PDF</button>
      </div>`;
    out.querySelector('.printBtn').onclick = () => printText(r.subject, out.querySelector('.letter').value);
  } catch (err) {
    out.innerHTML = '';
    toast(err.message, 'error');
  }
};

// ---------- Registry ----------
function renderRegistry() {
  const docs = Store.listDocuments();
  const el = document.getElementById('registryTab');
  if (!docs.length) {
    el.innerHTML = '<p class="text-sm text-slate-500">Henüz kaydedilmiş evrak yok.</p>';
    return;
  }
  el.innerHTML = docs
    .map(
      (d) => `
    <div class="bg-white border rounded-2xl p-4 text-sm space-y-1">
      <div class="flex gap-2 flex-wrap items-center">
        ${badge(PRIORITY_LABEL[d.urgency], PRIORITY_CLASS[d.urgency])}
        <span class="font-semibold">${esc(d.subject)}</span>
        ${badge(STATUS_LABEL[d.status], STATUS_CLASS[d.status])}
        <span class="text-slate-400 text-xs ml-auto">${esc(d.reference)} · ${formatDate(d.createdAt)}</span>
      </div>
      <p>${esc(d.summary)}</p>
      <p class="text-slate-500">${esc(d.sender)} → <span class="font-medium text-slate-700">${esc(d.routeTo)}</span>${d.deadline ? ` · Son tarih: ${new Date(d.deadline).toLocaleDateString('tr-TR')}` : ''}</p>
    </div>`
    )
    .join('');
}

showTab('incoming');
