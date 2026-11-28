// Statistics and AI insights for student affairs managers.
// Shows what students apply for most, and asks the AI what the office could improve
// (e.g. "many make-up exam requests -> publish a short guide before exam week").

// Assumption used for the "time saved" estimate; shown on screen so it is transparent.
const MINUTES_SAVED_PER_APPLICATION = 12;

function countBy(list, keyFn) {
  const counts = {};
  list.forEach((item) => {
    const key = keyFn(item) || 'Diğer';
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function barChart(title, rows, total) {
  if (!rows.length) return '';
  return `
  <div class="bg-white border rounded-2xl p-4 text-sm">
    <div class="font-semibold mb-2">${esc(title)}</div>
    ${rows
      .map(([label, value]) => {
        const pct = Math.round((value / total) * 100);
        return `
        <div class="mb-2">
          <div class="flex justify-between text-xs"><span>${esc(label)}</span><span>${value} (%${pct})</span></div>
          <div class="h-2 bg-slate-100 rounded-full"><div class="h-2 bg-indigo-600 rounded-full" style="width:${pct}%"></div></div>
        </div>`;
      })
      .join('')}
  </div>`;
}

function renderStatsPanel() {
  const apps = Store.listApplications();
  const panel = document.getElementById('statsPanel');
  if (!apps.length) {
    panel.innerHTML = '<p class="text-sm text-slate-500">İstatistik için önce başvuru gerekiyor. "Örnek başvuruları yükle" ile başlayabilirsin.</p>';
    return;
  }
  const decided = apps.filter((a) => a.status !== 'PENDING');
  const aiAgreed = decided.filter(
    (a) => ({ APPROVE: 'APPROVED', REJECT: 'REJECTED', NEEDS_INFO: 'NEEDS_INFO' })[a.suggestedDecision] === a.status
  ).length;
  const minutes = decided.length * MINUTES_SAVED_PER_APPLICATION; // only applications already handled

  panel.innerHTML = `
    <div class="grid sm:grid-cols-3 gap-3">
      <div class="bg-white border rounded-2xl p-4">
        <div class="text-2xl font-bold">${minutes} dk</div>
        <div class="text-xs text-slate-500">Tahmini kazanılan personel süresi (sonuçlanan ${decided.length} başvuru × ~${MINUTES_SAVED_PER_APPLICATION} dk varsayımı)</div>
      </div>
      <div class="bg-white border rounded-2xl p-4">
        <div class="text-2xl font-bold">${decided.length ? Math.round((aiAgreed / decided.length) * 100) + '%' : '-'}</div>
        <div class="text-xs text-slate-500">Personelin yapay zekâ önerisiyle aynı kararı verdiği başvurular (${aiAgreed}/${decided.length})</div>
      </div>
      <div class="bg-white border rounded-2xl p-4">
        <div class="text-2xl font-bold">${apps.filter((a) => a.eligible === false).length}</div>
        <div class="text-xs text-slate-500">Şartları sağlamadığı baştan tespit edilen başvuru</div>
      </div>
    </div>
    <div class="grid sm:grid-cols-2 gap-3">
      ${barChart('Başvuru türleri', countBy(apps, (a) => a.typeName), apps.length)}
      ${barChart('Bölümlere göre', countBy(apps, (a) => a.student?.department), apps.length)}
    </div>
    <div class="bg-white border-2 border-indigo-200 rounded-2xl p-4 text-sm space-y-2">
      <div class="flex items-center gap-2">
        <span class="font-semibold">🤖 Yapay zekâ içgörüsü</span>
        <button id="insightBtn" class="ml-auto px-3 py-1.5 rounded-lg bg-indigo-600 text-white">İçgörü üret</button>
      </div>
      <div id="insightOut" class="text-slate-600">${lastInsightHtml || 'Başvuru verisinden süreç iyileştirme önerileri çıkarır.'}</div>
    </div>`;

  document.getElementById('insightBtn').onclick = () => generateInsights(Store.listApplications());
}

let lastInsightHtml = ''; // keeps the last insight when the panel is re-rendered

// Called by staff.js after every decision, so the numbers stay current while the panel is open.
function refreshStatsPanel() {
  const panel = document.getElementById('statsPanel');
  if (panel && !panel.classList.contains('hidden')) renderStatsPanel();
}

async function generateInsights(apps) {
  const out = document.getElementById('insightOut');
  out.innerHTML = '<span class="animate-pulse">Veriler inceleniyor…</span>';
  // Send only aggregated, non-personal fields to the AI.
  const summary = apps.map((a) => ({
    type: a.typeName, department: a.student?.department, eligible: a.eligible,
    reason: a.eligibilityReason, status: a.status, priority: a.priority, date: a.createdAt.slice(0, 10),
  }));
  try {
    const r = await Gemini.generateJson({
      system: `Sen ${UNIVERSITY_NAME} öğrenci işleri daire başkanına rapor hazırlayan bir analistsin. Bugün: ${todayText()}.
Akademik takvim: ${ACADEMIC_CALENDAR}
Başvuru verisine bakarak kısa ve uygulanabilir içgörüler çıkar: hangi başvurular yoğun, neden olabilir, öğrencilerin sık yaptığı hata ne (ör. süre kaçırma), ofis ne yapmalı (duyuru, SSS, form, süreç değişikliği). Sayı uydurma, yalnızca verideki sayıları kullan.
YALNIZCA şu JSON'u döndür: {"headline": "tek cümle", "insights": ["..."], "actions": ["..."]}`,
      messages: [{ role: 'user', text: JSON.stringify(summary) }],
      mock: {
        headline: 'Başvuruların önemli kısmı sınav dönemiyle ilgili ve bir kısmı süre kaçırıldığı için şartları sağlamıyor.',
        insights: [
          'Mazeret sınavı ve not itirazı başvuruları vize haftası (16-27 Kasım) sonrasında yoğunlaşıyor.',
          'Kayıt dondurma talebi son başvuru tarihinden sonra gelmiş; öğrenciler tarihleri kaçırıyor.',
        ],
        actions: [
          'Final haftasından (4-15 Ocak) önce mazeret sınavı ve itiraz sürelerini anlatan kısa bir duyuru yayımlayın.',
          'Kayıt dondurma son tarihinden bir hafta önce öğrencilere hatırlatma gönderin.',
          'Sık sorulan sorular için asistandaki öneri butonlarını güncelleyin.',
        ],
      },
    });
    out.innerHTML = `
      <p class="font-medium text-slate-900">${esc(r.headline)}</p>
      <div><span class="font-medium">Gözlemler</span><ul class="list-disc ml-5">${(r.insights || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><span class="font-medium">Önerilen aksiyonlar</span><ul class="list-disc ml-5">${(r.actions || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    lastInsightHtml = out.innerHTML;
  } catch (err) {
    out.textContent = '';
    toast(err.message, 'error');
  }
}

document.getElementById('toggleStats').onclick = () => {
  const panel = document.getElementById('statsPanel');
  panel.classList.toggle('hidden');
  if (!panel.classList.contains('hidden')) renderStatsPanel();
};
