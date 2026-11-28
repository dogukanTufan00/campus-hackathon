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
};

// ---------- Incoming document analysis ----------
function mockAnalysis(doc) {
  const t = `${doc.subject} ${doc.body}`.toLocaleLowerCase('tr');
  const deadline = (doc.body.match(/(\d{2})\.(\d{2})\.(\d{4})/) || []).slice(1);
  let routeTo = 'Genel Sekreterlik';
  let category = 'Genel yazışma';
  let urgency = 'MEDIUM';
  if (/(arıza|klima|elektrik|kısa devre)/.test(t)) { routeTo = 'Yapı İşleri ve Teknik Daire Başkanlığı'; category = 'Teknik arıza'; urgency = 'HIGH'; }
  else if (/(izin|personel)/.test(t)) { routeTo = 'Personel Daire Başkanlığı'; category = 'Personel işlemi'; urgency = 'LOW'; }
  else if (/(burs)/.test(t)) { routeTo = 'Sağlık, Kültür ve Spor Daire Başkanlığı'; category = 'Bilgi talebi (burs)'; urgency = 'HIGH'; }
  return {
    summary: `${doc.sender}, "${doc.subject}" konusunda işlem talep ediyor.`,
    category,
    routeTo,
    routeReason: `Konu ${routeTo} görev alanına giriyor.`,
    urgency,
    deadline: deadline.length && !/izin/.test(t) ? `${deadline[2]}-${deadline[1]}-${deadline[0]}` : null,
    actions: ['Evrakı ilgili birime havale et', 'Son tarihi takvime ekle', 'Birimden dönüş gelince cevap yazısını gönder'],
    draftReply: `T.C.\n${UNIVERSITY_NAME.toLocaleUpperCase('tr')} REKTÖRLÜĞÜ\nGenel Sekreterlik\n\nSayı  : ...\nKonu  : ${doc.subject}\n\nMuhatap: ${doc.sender.toLocaleUpperCase('tr')}\n\nİlgi  : ${new Date().toLocaleDateString('tr-TR')} tarihli yazınız.\n\nİlgi yazı ile talep edilen husus Üniversitemizin ilgili birimine (${routeTo}) iletilmiş olup gerekli çalışma yapılmaktadır. Sonuç ayrıca bildirilecektir.\n\nBilgilerinizi arz/rica ederim.\n\n                                   Genel Sekreter`,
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
    </div>
    <p>${esc(r.summary)}</p>
    <label class="block font-medium">Havale edilecek birim
      <select class="routeSelect mt-1 w-full border rounded-lg px-3 py-2 font-normal">
        ${UNITS.map((u) => `<option ${u === r.routeTo ? 'selected' : ''}>${esc(u)}</option>`).join('')}
      </select>
    </label>
    <p class="text-slate-500">Gerekçe: ${esc(r.routeReason)}</p>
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
    out.innerHTML = analysisCard(doc, r, false);
    out.querySelector('.printBtn').onclick = () => printText(doc.subject, out.querySelector('.draft').value);
    out.querySelector('.saveBtn').onclick = () => {
      const saved = Store.addDocument({
        ...doc,
        ...r,
        routeTo: out.querySelector('.routeSelect').value,
        draftReply: out.querySelector('.draft').value,
      });
      toast(`Kaydedildi ve havale edildi: ${saved.reference}`);
      out.innerHTML = analysisCard(doc, saved, true);
    };
  } catch (err) {
    out.innerHTML = '';
    toast(err.message, 'error');
  }
};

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
      mock: {
        subject: 'Final haftası kütüphane çalışma saatleri',
        text: `T.C.\n${UNIVERSITY_NAME.toLocaleUpperCase('tr')} REKTÖRLÜĞÜ\nGenel Sekreterlik\n\nSayı  : ...\nKonu  : Final haftası kütüphane çalışma saatleri\n\n${(to || 'İLGİLİ BİRİMLERE').toLocaleUpperCase('tr')}\n\n2026-2027 güz yarıyılı final sınavları süresince (4-15 Ocak 2027) Merkez Kütüphanenin 24 saat açık tutulmasına karar verilmiştir. Bu süreçte güvenlik personeli sayısı artırılacaktır. Konunun birim öğrencilerinize duyurulması hususunda;\n\nBilgilerinizi ve gereğini rica ederim.\n\n                                   Genel Sekreter`,
      },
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
