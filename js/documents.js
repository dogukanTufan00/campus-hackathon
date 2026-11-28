// Document verification: the student attaches a photo of a supporting document
// (e.g. a medical report). Gemini reads the image (vision), extracts the key facts and
// checks them against the petition. The deadline check is calculated in code.
// The clerk still makes the final decision.

const DocumentCheck = (() => {
  const MAX_SIDE = 1280; // resize before sending: faster upload, enough detail to read text
  const THUMB_SIDE = 260; // small copy kept in localStorage for the staff panel

  function canvasFromImage(img, maxSide) {
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Görsel açılamadı.'));
      img.src = src;
    });
  }

  // Returns { mimeType, data (base64 for Gemini), thumb (small data URL for storage) }
  async function prepareImage(src) {
    const img = await loadImage(src);
    const big = canvasFromImage(img, MAX_SIDE).toDataURL('image/jpeg', 0.85);
    const thumb = canvasFromImage(img, THUMB_SIDE).toDataURL('image/jpeg', 0.7);
    return { mimeType: 'image/jpeg', data: big.split(',')[1], thumb };
  }

  function fromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => prepareImage(reader.result).then(resolve, reject);
      reader.onerror = () => reject(new Error('Dosya okunamadı.'));
      reader.readAsDataURL(file);
    });
  }

  // A clearly marked SAMPLE medical report (fictional hospital) for the live demo.
  function sampleReportSvg(profile) {
    const name = esc(profile.name || 'Demo Öğrenci');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="1000" viewBox="0 0 820 1000">
      <rect width="820" height="1000" fill="#fffdf7"/>
      <text x="410" y="520" font-size="120" fill="#e11d48" fill-opacity="0.10" text-anchor="middle" transform="rotate(-30 410 520)" font-family="Arial" font-weight="700">ÖRNEKTİR</text>
      <text x="410" y="80" font-size="22" text-anchor="middle" font-family="Arial">T.C. ÖRNEK İL SAĞLIK MÜDÜRLÜĞÜ</text>
      <text x="410" y="115" font-size="26" text-anchor="middle" font-family="Arial" font-weight="700">ÖRNEK DEVLET HASTANESİ</text>
      <text x="410" y="190" font-size="30" text-anchor="middle" font-family="Arial" font-weight="700">İSTİRAHAT RAPORU</text>
      <line x1="60" y1="215" x2="760" y2="215" stroke="#333"/>
      <g font-family="Arial" font-size="22">
        <text x="70" y="275">Adı Soyadı      : ${name}</text>
        <text x="70" y="320">Rapor No        : 2026/48213</text>
        <text x="70" y="365">Poliklinik      : Dahiliye</text>
        <text x="70" y="410">Tanı            : Akut üst solunum yolu enfeksiyonu</text>
        <text x="70" y="480">Yukarıda bilgileri yazılı hastanın 24.11.2026 tarihinden</text>
        <text x="70" y="515">itibaren 3 (üç) gün istirahati uygundur.</text>
        <text x="70" y="575">İstirahat başlangıç : 24.11.2026</text>
        <text x="70" y="615">İstirahat bitiş     : 26.11.2026</text>
        <text x="70" y="690">Rapor tarihi        : 24.11.2026</text>
        <text x="500" y="820">Uzm. Dr. (Örnek)</text>
        <text x="500" y="855">İmza / Kaşe</text>
      </g>
      <circle cx="580" cy="760" r="48" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <text x="580" y="767" font-size="14" fill="#1d4ed8" text-anchor="middle" font-family="Arial">ÖRNEK KAŞE</text>
      <text x="410" y="960" font-size="16" fill="#e11d48" text-anchor="middle" font-family="Arial">Bu belge KampüsAsist demosu için hazırlanmış ÖRNEK bir belgedir, geçerliliği yoktur.</text>
    </svg>`;
  }

  function sampleReport(profile) {
    const svg = sampleReportSvg(profile);
    return prepareImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }

  // Parses "24.11.2026" or "2026-11-24" into YYYY-MM-DD.
  function toIsoDate(value) {
    if (!value) return null;
    let m = String(value).match(/(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = String(value).match(/(\d{1,2})[./](\d{1,2})[./](\d{4})/);
    return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
  }

  async function verify(petition, image, profile) {
    const result = await Gemini.generateJson({
      system: `Sen ${UNIVERSITY_NAME} öğrenci işlerinde başvuru eklerini ön inceleyen bir yardımcısın. Bugün: ${todayText()}.
Görseldeki belgeyi oku ve başvuruyla tutarlılığını kontrol et. Okuyamadığın bilgiyi uydurma, null yaz.
Kontroller (checks): belge türü başvuru için uygun mu; belgedeki isim öğrenciyle eşleşiyor mu; tarihler başvurudaki olayı (ör. sınav tarihini) kapsıyor mu; imza/kaşe görünüyor mu; belge okunaklı mı.
Bu bir demo ortamıdır: belge üzerinde "ÖRNEKTİR" / "geçerliliği yoktur" ibaresi varsa bunu yalnızca notes alanında belirt, overall sonucunu bu yüzden düşürme; diğer kontrolleri normal yap.
Tüm metinler Türkçe olsun.
YALNIZCA şu JSON'u döndür:
{"documentType": "", "personName": "", "issuer": "", "issueDate": "GG.AA.YYYY veya null", "startDate": "GG.AA.YYYY veya null", "endDate": "GG.AA.YYYY veya null",
 "checks": [{"label": "", "ok": true, "detail": ""}], "overall": "VERIFIED | SUSPICIOUS | INSUFFICIENT", "notes": ""}`,
      messages: [
        {
          role: 'user',
          text: `Öğrenci: ${profile.name || '-'} (${profile.studentNo || '-'})\nBaşvuru türü: ${petition.typeName} (${petition.article})\nBaşvuru özeti: ${petition.summary}\nDilekçe:\n${petition.text}`,
        },
      ],
      images: [{ mimeType: image.mimeType, data: image.data }],
      mock: {
        documentType: 'İstirahat raporu',
        personName: profile.name || 'Demo Öğrenci',
        issuer: 'Örnek Devlet Hastanesi',
        issueDate: '24.11.2026',
        startDate: '24.11.2026',
        endDate: '26.11.2026',
        checks: [
          { label: 'Belge türü uygun', ok: true, detail: 'Sağlık (istirahat) raporu, mazeret sınavı için geçerli belge türü.' },
          profile.name
            ? { label: 'İsim eşleşiyor', ok: true, detail: 'Belgedeki isim başvuru sahibiyle aynı.' }
            : { label: 'İsim eşleşiyor', ok: false, detail: 'Profilde isim yok, karşılaştırılamadı.' },
          { label: 'Tarih sınavı kapsıyor', ok: true, detail: '24-26 Kasım istirahati, 25 Kasım vizesini kapsıyor.' },
          { label: 'İmza / kaşe', ok: true, detail: 'İmza ve kaşe alanı görünüyor.' },
        ],
        overall: 'VERIFIED',
        notes: 'Belge üzerinde "ÖRNEKTİR" ibaresi var (demo belgesi).',
      },
    });

    // Deadline check is done in code, not by the AI (Madde 20 / 23: 5 business days).
    const end = toIsoDate(result.endDate);
    if (end && /5 iş günü/.test(REGULATION_TEXT) && ['MAKEUP_EXAM', 'GRADE_APPEAL'].includes(petition.typeId)) {
      const { deadline, deadline_text } = RegulationTools.handlers.add_business_days({ start_date: end, days: 5 });
      const today = new Date();
      const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      result.checks = result.checks || [];
      result.checks.push({
        label: 'Başvuru süresi (kodla hesaplandı)',
        ok: todayIso <= deadline,
        detail: `Belge bitişi ${end} + 5 iş günü = ${deadline_text}. Bugün: ${todayIso}.`,
      });
      if (todayIso > deadline && result.overall === 'VERIFIED') result.overall = 'SUSPICIOUS';
    }
    return result;
  }

  const OVERALL = {
    VERIFIED: ['✅ Belge doğrulandı', 'bg-emerald-100 text-emerald-700'],
    SUSPICIOUS: ['⚠️ Belgede tutarsızlık var', 'bg-amber-100 text-amber-700'],
    INSUFFICIENT: ['❌ Belge yetersiz', 'bg-red-100 text-red-700'],
  };

  function overallBadge(overall) {
    const [label, cls] = OVERALL[overall] || OVERALL.INSUFFICIENT;
    return badge(label, cls);
  }

  function renderResult(r, thumb) {
    return `
      <div class="flex gap-3 items-start">
        ${thumb ? `<img src="${thumb}" alt="Ek belge" class="w-24 rounded-lg border shrink-0">` : ''}
        <div class="space-y-1 text-sm min-w-0">
          <div class="flex gap-2 flex-wrap items-center">${overallBadge(r.overall)} <span class="text-slate-500">${esc(r.documentType || '')}</span></div>
          <div class="text-xs text-slate-600">${esc(r.personName || '-')} · ${esc(r.issuer || '-')} · ${esc(r.startDate || '?')} – ${esc(r.endDate || '?')}</div>
          <ul class="text-xs space-y-0.5">${(r.checks || [])
            .map((c) => `<li>${c.ok ? '✓' : '✗'} <span class="font-medium">${esc(c.label)}</span>: ${esc(c.detail)}</li>`)
            .join('')}</ul>
          ${r.notes ? `<div class="text-xs text-slate-500">Not: ${esc(r.notes)}</div>` : ''}
        </div>
      </div>`;
  }

  // A clearly marked SAMPLE official letter (fictional) for the rectorate "scan a paper document" demo.
  // d = { sender, subject, body } from data/samples.js
  function sampleLetterSvg(d) {
    const paper = d.paper || {};
    // Body without "Ek:" lines (attachments are drawn separately at the bottom); paragraphs keep a blank line.
    const paragraphs = d.body.split('\n').filter((p) => !/^Ek:/i.test(p.trim()));
    const lines = [];
    paragraphs.forEach((p) => {
      if (!p.trim()) return lines.push('');
      let line = '';
      p.split(' ').forEach((w) => {
        if ((line + ' ' + w).length > 62) {
          lines.push(line);
          line = w;
        } else line = line ? `${line} ${w}` : w;
      });
      lines.push(line);
    });
    const letterhead = (paper.letterhead || ['T.C.', 'ÖRNEK ÜNİVERSİTESİ', d.sender.toLocaleUpperCase('tr')])
      .map((l, i) => `<text x="410" y="${80 + i * 32}" text-anchor="middle" font-weight="700">${esc(l)}</text>`)
      .join('');
    const body = lines.map((l, i) => `<text x="80" y="${420 + i * 34}">${esc(l)}</text>`).join('');
    const end = 420 + lines.length * 34;
    const attachments = (paper.attachments || [])
      .map((a, i) => `<text x="80" y="${end + 170 + i * 30}">${i === 0 ? 'Ek' + (paper.attachments.length > 1 ? 'ler' : '') + ':' : ''}</text><text x="150" y="${end + 170 + i * 30}">${paper.attachments.length > 1 ? i + 1 + '. ' : ''}${esc(a)}</text>`)
      .join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="1100" viewBox="0 0 820 1100">
    <rect width="820" height="1100" fill="#fffef9"/>
    <text x="410" y="560" font-size="120" fill="#e11d48" fill-opacity="0.08" text-anchor="middle" transform="rotate(-30 410 560)" font-family="Arial" font-weight="700">ÖRNEKTİR</text>
    <g font-family="Times New Roman, serif" font-size="22" fill="#111">
      ${letterhead}
      ${paper.number ? `<text x="80" y="220">Sayı  : ${esc(paper.number)}</text>` : ''}
      <text x="600" y="220">${esc(paper.date || '')}</text>
      <text x="80" y="256">Konu  : ${esc(d.subject)}</text>
      <text x="410" y="340" text-anchor="middle" font-weight="700">${esc(paper.to || 'REKTÖRLÜK MAKAMINA')}</text>
      ${body}
      <text x="540" y="${end + 50}">${esc((paper.signer || [])[0] || '')}</text>
      <text x="540" y="${end + 84}">${esc((paper.signer || [])[1] || '')}</text>
      ${attachments}
    </g>
    <text x="410" y="1060" font-size="16" fill="#e11d48" text-anchor="middle" font-family="Arial">KampüsAsist demosu için hazırlanmış ÖRNEK evraktır, geçerliliği yoktur.</text>
  </svg>`;
  }

  return { fromFile, prepareImage, sampleReport, sampleReportSvg, sampleLetterSvg, verify, renderResult, overallBadge };
})();
