// Student assistant: answers questions from the regulation and prepares petitions.

renderHeader('student');

const conversation = []; // [{role, text}] sent to Gemini on every turn
const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('chatInput');

// ---------- Profile ----------
function loadProfile() {
  const p = Store.getProfile();
  document.getElementById('pName').value = p.name;
  document.getElementById('pNo').value = p.studentNo;
  document.getElementById('pDept').value = p.department;
  document.getElementById('profileSummary').textContent = p.name ? `— ${p.name}, ${p.studentNo}, ${p.department}` : '(doldurulmadı)';
  if (!p.name) document.getElementById('profileBox').open = true;
}
// Opens the profile box, scrolls to it and puts the cursor in the first empty field.
function askForProfile(message) {
  toast(message, 'error');
  const box = document.getElementById('profileBox');
  box.open = true;
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const empty = ['pName', 'pNo', 'pDept'].map((id) => document.getElementById(id)).find((el) => !el.value.trim());
  (empty || document.getElementById('pName')).focus({ preventScroll: true });
}

document.getElementById('saveProfile').onclick = () => {
  if (!document.getElementById('pName').value.trim() || !document.getElementById('pNo').value.trim()) {
    askForProfile('Ad Soyad ve Öğrenci No zorunlu.');
    return;
  }
  Store.saveProfile({
    name: document.getElementById('pName').value.trim(),
    studentNo: document.getElementById('pNo').value.trim(),
    department: document.getElementById('pDept').value.trim(),
  });
  loadProfile();
  document.getElementById('profileBox').open = false;
  toast('Bilgiler kaydedildi');
};

// ---------- Tabs ----------
function showTab(name) {
  document.getElementById('chatTab').classList.toggle('hidden', name !== 'chat');
  document.getElementById('mineTab').classList.toggle('hidden', name !== 'mine');
  document.querySelectorAll('.tab').forEach((b) => {
    const on = b.dataset.tab === name;
    b.className = `tab px-3 py-1.5 rounded-lg ${on ? 'bg-indigo-600 text-white' : 'bg-white border'}`;
  });
  if (name === 'mine') renderMyApplications();
}
document.querySelectorAll('.tab').forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));

// ---------- AI prompt ----------
// withTools = true: the model gets no regulation text, it must look things up with tools.
// withTools = false (fallback): the whole regulation is pasted into the prompt, as before.
// Detects the language of the student's message in code. The small (lite) model tends to
// answer in Turkish because the prompt is Turkish, so we tell it the answer language explicitly.
const LANGUAGE_NAMES = { tr: 'Türkçe', en: 'English', ar: 'العربية (Arabic)', ru: 'Русский (Russian)', de: 'Deutsch', fr: 'Français', es: 'Español', fa: 'فارسی (Persian)' };
function detectLanguage(text) {
  const t = ` ${text.toLowerCase()} `;
  if (/[؀-ۿ]/.test(t)) return /[پچژگ]/.test(t) ? 'fa' : 'ar';
  if (/[Ѐ-ӿ]/.test(t)) return 'ru';
  // ö and ü exist in both Turkish and German, so German markers are checked first.
  if (/[äß]/.test(t) || /\s(ich|und|nicht|die|der|habe|wie)\s/.test(t)) return 'de';
  if (/[çğışöü]/.test(t) || /\s(ve|bir|ne|nasıl|mi|mı|için|var|yok|ders|sınav|evet|hayır)\s/.test(t)) return 'tr';
  if (/\s(je|est|les|pas|examen|comment)\s/.test(t) || /[àèêç]/.test(t)) return 'fr';
  if (/\s(el|los|que|cómo|examen|estaba)\s/.test(t) || /[ñ¿¡]/.test(t)) return 'es';
  if (/\s(the|i|my|is|was|what|how|can|do|and|to|yes|no|it|of|in)\s/.test(t)) return 'en';
  return null; // unknown (e.g. "Data Structures, 24-26 November"): caller keeps the previous language
}
let currentLanguage = 'tr';

// preSearch: articles we already found for the student's message (sent with the prompt to save a round trip).
function buildSystemPrompt(withTools, preSearch) {
  const p = Store.getProfile();
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const knowledge = withTools
    ? `BİLGİ KAYNAĞIN: yönetmeliğin tamamı sana verilmedi. Öğrencinin mesajı için ön arama yapıldı:
ÖN ARAMA SONUÇLARI:
${(preSearch?.found ? preSearch.articles : ['(eşleşme yok)']).join('\n')}

${ACADEMIC_CALENDAR}

ARAÇ KURALLARI (hız önemli, gereksiz araç çağırma):
- Ön arama sonuçları yeterliyse tekrar arama YAPMA. Yalnızca başka bir maddeye ihtiyaç varsa search_regulation veya get_article kullan.
- Süre/son tarih hesabını ASLA kendin yapma: add_business_days / business_days_between kullan.
- Gereken tüm araçları TEK TURDA birlikte çağır; sonra doğrudan son JSON cevabını yaz.
- Ön arama ya da araç sonucunda olmayan bir madde numarası yazma.`
    : `BİLGİ KAYNAĞIN (yalnızca bunu kullan, madde uydurma):
${REGULATION_TEXT}
${ACADEMIC_CALENDAR}`;
  const langName = LANGUAGE_NAMES[currentLanguage] || currentLanguage;
  const langRule =
    currentLanguage === 'tr'
      ? 'CEVAP DİLİ: Türkçe. "language": "tr", "textTranslation": null.'
      : `CEVAP DİLİ: ${langName}. Öğrenci bu dilde yazdı. "reply" alanını MUTLAKA ${langName} dilinde yaz (Türkçe YAZMA), "language": "${currentLanguage}". Dilekçe "text" Türkçe kalır, "textTranslation" ${langName} dilinde olur.`;
  return `${langRule}

Sen ${UNIVERSITY_NAME} öğrenci işlerinin yapay zekâ asistanısın. Öğrencilere kısa ve net yardım edersin. Uluslararası öğrencilere de hizmet verirsin.
Bugünün tarihi: ${todayText()} (${todayIso}).
Öğrenci: ${p.name || 'belirtilmedi'}, No: ${p.studentNo || 'belirtilmedi'}, Bölüm: ${p.department || 'belirtilmedi'}.

${knowledge}

DİLEKÇE TÜRLERİ (JSON): ${JSON.stringify(PETITION_TYPES)}

KURALLAR:
1. Bir soruya cevap verirken dayandığın madde numarasını "citations" alanına yaz. Bilgi kaynağında yoksa bunu açıkça söyle ve öğrenci işlerine yönlendir.
2. Öğrenci dilekçe gerektiren bir durum anlatırsa uygun dilekçe türünü seç. Dilekçe için gerekli bilgiler (ör. ders adı, sınav tarihi, mazeret tarihleri, gerekçe) eksikse intent="COLLECTING" yap ve eksikleri tek mesajda sor.
3. Bilgiler tamamsa intent="PETITION_READY" yap. Süre ve şartları bugünün tarihine ve takvime göre kontrol et; iş günü hesabında hafta sonunu ve resmî tatilleri sayma. eligible alanına true/false yaz ve gerekçesini eligibilityReason'a yaz.
4. Şartlar sağlanmıyorsa bunu dürüstçe söyle ama öğrenci isterse dilekçeyi yine hazırla.
5. Dilekçe metni resmî Türk dilekçe formatında olsun: üstte ilgili makam ("... BÖLÜM BAŞKANLIĞINA" veya "... DEKANLIĞINA"), gövde, "Gereğinin yapılmasını arz ederim.", tarih, ad soyad, öğrenci no, bölüm, imza yeri ve "Ekler:" listesi.
6. priority: süre kısıtı yakın veya sınavla ilgiliyse HIGH, normal işlemse MEDIUM, bilgi/belge talebiyse LOW.
7. suggestedDecision personel için öneridir: şartlar sağlanıyor ve belge tamamsa APPROVE, şart sağlanmıyorsa REJECT, belge eksikse NEEDS_INFO.
8. DİL: Öğrencinin son mesajı hangi dildeyse "reply" o dilde olsun ve "language" alanına ISO kodunu yaz (tr, en, ar, de, fr, ru...).
   Öğrenci Türkçe dışında yazdıysa search_regulation'ı Türkçe anahtar kelimelerle çağır.
   Personele giden alanlar (summary, eligibilityReason, suggestedReason, typeName, requiredDocs) ve dilekçe metni "text" HER ZAMAN Türkçe olur.
   Öğrenci Türkçe dışında yazdıysa "textTranslation" alanına dilekçenin öğrencinin dilinde kısa çevirisini yaz ki ne imzaladığını anlasın; Türkçe ise null.

YALNIZCA şu JSON'u döndür:
{"reply": "öğrenciye mesajın", "language": "tr", "citations": ["Madde 20"], "intent": "ANSWER | COLLECTING | PETITION_READY",
 "petition": null veya {"typeId": "", "typeName": "", "article": "", "eligible": true, "eligibilityReason": "", "requiredDocs": [], "summary": "personel için tek cümle özet", "priority": "HIGH|MEDIUM|LOW", "decidedBy": "", "suggestedDecision": "APPROVE|REJECT|NEEDS_INFO", "suggestedReason": "", "text": "Türkçe dilekçe metni", "textTranslation": null}}

TEKRAR: ${langRule}`;
}

// Demo-mode answers so the app works without an API key or internet.
function mockReply(userText) {
  const t = userText.toLocaleLowerCase('tr');
  const p = Store.getProfile();
  const english = currentLanguage === 'en'; // language was already detected in send()
  // Demo mode also looks at the conversation: an answer to a follow-up question continues that flow.
  const previous = conversation.filter((m) => m.role === 'assistant').slice(-1)[0];
  const prev = previous ? JSON.parse(previous.text) : null;
  const askedAbout = (article) => prev?.intent === 'COLLECTING' && (prev.citations || []).includes(article);
  // A new question (contains "?") or another topic is not treated as the answer to the freeze question.
  const otherTopic = /(\?|itiraz|notuma|bütünleme|devams|yemekhane|muafiyet|mezun|sınav|vize|giremedim)/.test(t);
  const freezeFollowUp = askedAbout('Madde 30') && !otherTopic;
  const appealFollowUp = askedAbout('Madde 23') && !/(\?|dondur|hasta|rapor)/.test(t);
  // Topic words win over "hasta/rapor": "Annem hasta, kayıt dondurmak istiyorum" is a freeze request.
  const notMakeup = appealFollowUp || /(dondur|itiraz|notuma|appeal|grade|freeze|puan|toplan|yanlış)/.test(t);
  const makeupWords = /(hasta|rapor|mazeret|vize|giremedim|sick|missed|midterm|medical)/.test(t);
  // Demo mode: take the course name from the student's own words if they gave one ("my Data Structures midterm",
  // "Veri Yapıları vizesine"); otherwise leave a blank for the student to fill in.
  const courseMatch =
    userText.match(/my ([A-Za-z][A-Za-z ]+?) (?:midterm|exam)/i) ||
    userText.match(/([A-ZÇĞİÖŞÜ][a-zçğıöşü]+(?: [A-ZÇĞİÖŞÜ][a-zçğıöşü]+)*) (?:vizesine|dersinin|dersi|sınavına)/);
  const course = courseMatch ? courseMatch[1].trim() : '';
  if (!freezeFollowUp && !notMakeup && makeupWords) {
    return {
      reply: english
        ? 'Get well soon. This is a make-up exam application under Article 20. You must apply within 5 business days after your medical report ends; your deadline is 3 December 2026, so you are on time. I prepared your petition in Turkish (official language) with an English translation below. Do not forget to attach your medical report.'
        : 'Geçmiş olsun. Bu durum Madde 20 kapsamında mazeret sınavı başvurusudur. Rapor bitiminden itibaren 5 iş günü içindesin, başvurun süresinde görünüyor. Dilekçeni hazırladım; sağlık raporunu eklemeyi unutma.',
      language: english ? 'en' : 'tr',
      citations: ['Madde 20'],
      _tools: ['🔎 Yönetmelikte arandı: "mazeret sınavı rapor" → Madde 20', '🧮 2026-11-26 + 5 iş günü = 2026-12-03'],
      intent: 'PETITION_READY',
      petition: {
        typeId: 'MAKEUP_EXAM',
        typeName: 'Mazeret sınavı başvurusu',
        article: 'Madde 20',
        eligible: true,
        eligibilityReason: 'Rapor 26 Kasım 2026\'da bitti; 5 iş günlük süre 3 Aralık 2026\'da doluyor.',
        requiredDocs: ['Sağlık raporu'],
        summary: `Sağlık raporu nedeniyle 25 Kasım ${course ? course + ' ' : ''}vizesine giremeyen öğrenci mazeret sınavı talep ediyor.`,
        priority: 'HIGH',
        decidedBy: 'Fakülte Yönetim Kurulu',
        suggestedDecision: 'APPROVE',
        suggestedReason: 'Başvuru süresinde ve rapor ekli; Madde 20 şartları sağlanıyor.',
        text: `${UNIVERSITY_NAME.toLocaleUpperCase('tr')}\n${(p.department || 'BİLGİSAYAR MÜHENDİSLİĞİ').toLocaleUpperCase('tr')} BÖLÜM BAŞKANLIĞINA\n\nBölümünüz ${p.studentNo || '...'} numaralı öğrencisiyim. 24-26 Kasım 2026 tarihleri arasında aldığım sağlık raporu nedeniyle 25 Kasım 2026 tarihinde yapılan ${course || '………………'} dersinin ara sınavına giremedim. Yönetmeliğin 20. maddesi uyarınca mazeret sınavına alınmam hususunda;\n\nGereğinin yapılmasını arz ederim.\n\n${new Date().toLocaleDateString('tr-TR')}\n\nAd Soyad: ${p.name || '...'}\nÖğrenci No: ${p.studentNo || '...'}\nBölüm: ${p.department || '...'}\nİmza:\n\nEkler:\n1. Sağlık raporu (1 sayfa)`,
        textTranslation: english
          ? `To the Head of Department: I could not attend the ${course || '………'} midterm on 25 November 2026 because of my medical report (24-26 November 2026). Under Article 20, I kindly request to take the make-up exam. Attachment: medical report.`
          : null,
      },
    };
  }
  if (freezeFollowUp) {
    return {
      reply: 'Teşekkürler. Gerekçen Madde 30 kapsamında. Güz dönemi son başvuru tarihi (23 Ekim 2026) geçti; ancak sonradan doğan sağlık sorunları için dönem içinde başvuru yapılabiliyor. Dilekçeni hazırladım, gerekçe belgeni eklemeyi unutma.',
      language: 'tr',
      citations: ['Madde 30'],
      _tools: ['🔎 Yönetmelikte arandı: "kayıt dondurma gerekçe" → Madde 30', '📅 Akademik takvime bakıldı'],
      intent: 'PETITION_READY',
      petition: {
        typeId: 'REGISTRATION_FREEZE', typeName: 'Kayıt dondurma', article: 'Madde 30', eligible: true,
        eligibilityReason: 'Son tarih geçmiş ama gerekçe sonradan doğan bir durum; Madde 30 istisnası kapsamında değerlendirilebilir.',
        requiredDocs: ['Gerekçeyi gösteren belge (rapor vb.)'],
        summary: `Öğrenci kayıt dondurmak istiyor. Gerekçe: ${userText.slice(0, 120)}`,
        priority: 'MEDIUM', decidedBy: 'Fakülte Yönetim Kurulu', suggestedDecision: 'NEEDS_INFO',
        suggestedReason: 'Gerekçe belgesi incelendikten sonra fakülte yönetim kuruluna sunulmalı.',
        text: `${UNIVERSITY_NAME.toLocaleUpperCase('tr')}\n${(p.department || '...').toLocaleUpperCase('tr')} BÖLÜM BAŞKANLIĞINA\n\nBölümünüz ${p.studentNo || '...'} numaralı öğrencisiyim. ${userText.trim().replace(/\.?$/, '.')} Bu nedenle yönetmeliğin 30. maddesi uyarınca 2026-2027 güz yarıyılında kaydımın dondurulması hususunda;\n\nGereğinin yapılmasını arz ederim.\n\n${new Date().toLocaleDateString('tr-TR')}\n\nAd Soyad: ${p.name || '...'}\nÖğrenci No: ${p.studentNo || '...'}\nBölüm: ${p.department || '...'}\nİmza:\n\nEkler:\n1. Gerekçe belgesi`,
        textTranslation: null,
      },
    };
  }
  // Answer to "which course / which exam?" → prepare the grade appeal petition with the student's own words.
  if (appealFollowUp) {
    return {
      reply: english
        ? 'Thank you. I prepared your grade appeal under Article 23. It will be reviewed for a material error and you will be informed within 10 business days.'
        : 'Teşekkürler. Madde 23 kapsamında itiraz dilekçeni hazırladım. İtirazın maddi hata açısından incelenecek ve sonuç 10 iş günü içinde bildirilecek.',
      language: english ? 'en' : 'tr',
      citations: ['Madde 23'],
      _tools: ['🔎 Yönetmelikte arandı: "sınav sonucu itiraz" → Madde 23'],
      intent: 'PETITION_READY',
      petition: {
        typeId: 'GRADE_APPEAL', typeName: 'Sınav sonucuna itiraz', article: 'Madde 23', eligible: true,
        eligibilityReason: 'Sonuçların ilanından itibaren 5 iş günü içinde yapılan maddi hata itirazı.',
        requiredDocs: [],
        summary: `Öğrenci sınav sonucuna maddi hata itirazında bulunuyor: ${userText.slice(0, 120)}`,
        priority: 'MEDIUM', decidedBy: 'Bölüm Başkanlığı', suggestedDecision: 'APPROVE',
        suggestedReason: 'Süresinde yapılmış maddi hata itirazı; öğretim elemanına iletilmeli.',
        text: `${UNIVERSITY_NAME.toLocaleUpperCase('tr')}\n${(p.department || '...').toLocaleUpperCase('tr')} BÖLÜM BAŞKANLIĞINA\n\nBölümünüz ${p.studentNo || '...'} numaralı öğrencisiyim. ${userText.trim().replace(/\.?$/, '.')} Yönetmeliğin 23. maddesi uyarınca sınav kâğıdımın maddi hata yönünden yeniden incelenmesi hususunda;\n\nGereğinin yapılmasını arz ederim.\n\n${new Date().toLocaleDateString('tr-TR')}\n\nAd Soyad: ${p.name || '...'}\nÖğrenci No: ${p.studentNo || '...'}\nBölüm: ${p.department || '...'}\nİmza:`,
        textTranslation: english ? `To the Head of Department: ${userText.trim()} Under Article 23, I request that my exam paper be re-examined for a material error.` : null,
      },
    };
  }
  if (/(itiraz|notuma|appeal|grade)/.test(t)) {
    return {
      reply: english
        ? 'Grade appeals follow Article 23: you submit a petition to the head of department within 5 business days after results are announced; it is reviewed for material errors (e.g. points not added) and you get an answer within 10 business days. Final grades are announced on 19 January 2027, so your last day would be 26 January 2027. Which course and which exam do you want to appeal?'
        : 'Sınav sonucuna itiraz Madde 23\'e göre yapılır: sonuçların ilanından itibaren 5 iş günü içinde bölüm başkanlığına dilekçe verirsin; itiraz maddi hata (ör. puanın toplanmaması) için incelenir ve sonuç 10 iş günü içinde bildirilir. Final notları 19 Ocak 2027\'de ilan edilecek; bu durumda son itiraz günün 26 Ocak 2027. Hangi ders ve hangi sınav için itiraz etmek istiyorsun?',
      language: english ? 'en' : 'tr',
      citations: ['Madde 23'],
      _tools: ['🔎 Yönetmelikte arandı: "sınav sonucu itiraz" → Madde 23', '📅 Akademik takvime bakıldı', '🧮 2027-01-19 + 5 iş günü = 2027-01-26'],
      intent: 'COLLECTING',
      petition: null,
    };
  }
  if (/(dondur)/.test(t)) {
    return {
      reply: 'Kayıt dondurma Madde 30\'a göre en fazla iki yarıyıl yapılabilir. Güz dönemi son başvuru tarihi 23 Ekim 2026 idi; ancak ani hastalık gibi sonradan doğan durumlarda dönem içinde de başvurabilirsin. Gerekçen nedir (sağlık, askerlik, ailevi, ekonomik)? Belgen var mı?',
      citations: ['Madde 30'],
      _tools: ['🔎 Yönetmelikte arandı: "kayıt dondurma" → Madde 30', '📅 Akademik takvime bakıldı'],
      intent: 'COLLECTING',
      petition: null,
    };
  }
  // Generic demo answer: search the regulation; if nothing matches, say it is out of scope.
  const hit = RegulationTools.handlers.search_regulation({ query: userText });
  if (!hit.found) {
    return {
      reply: english
        ? 'This topic is not covered by the regulation, so I cannot give a definite answer. Please contact student affairs (or the relevant unit). I am happy to help with regulation-related questions.'
        : 'Bu konu yönetmelikte yer almıyor, o yüzden kesin bilgi veremem. Öğrenci işleri (ya da ilgili birim, ör. yemekhane için SKS) ile iletişime geçmeni öneririm. Yönetmelikle ilgili bir sorun olursa yardımcı olurum.',
      language: english ? 'en' : 'tr',
      citations: [],
      _tools: [`🔎 Yönetmelikte arandı: "${userText.slice(0, 30)}" → sonuç yok`],
      intent: 'ANSWER',
      petition: null,
    };
  }
  if (!/(devam|devamsız)/.test(t)) {
    const first = hit.articles[0];
    const number = first.split(' - ')[0];
    return {
      reply: `Yönetmelikte ilgili madde: ${first.split(': ').slice(1).join(': ')}`,
      language: 'tr',
      citations: [number],
      _tools: [`🔎 Yönetmelikte arandı: "${userText.slice(0, 30)}" → ${number}`],
      intent: 'ANSWER',
      petition: null,
    };
  }
  return {
    reply: 'Teorik derslerin en az %70\'ine, uygulamalı derslerin en az %80\'ine devam etmen gerekiyor. Örneğin 14 haftalık teorik bir derste en fazla 4 hafta devamsızlık yapabilirsin. Devam şartını sağlamazsan final ve bütünlemeye giremezsin. Sağlık raporu devamsızlığı silmez.',
    citations: ['Madde 15'],
    _tools: ['🔎 Yönetmelikte arandı: "devamsızlık sınırı" → Madde 15'],
    intent: 'ANSWER',
    petition: null,
  };
}

// ---------- Chat rendering ----------
function addBubble(role, html) {
  const wrap = document.createElement('div');
  wrap.className = role === 'user' ? 'flex justify-end' : 'flex justify-start';
  wrap.innerHTML = `<div class="max-w-[90%] min-w-0 break-words [overflow-wrap:anywhere] rounded-2xl px-4 py-3 text-sm ${
    role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border'
  }">${html}</div>`;
  messagesEl.appendChild(wrap);
  wrap.style.scrollMarginBottom = '96px'; // keep it above the sticky message box
  wrap.scrollIntoView({ behavior: 'smooth', block: 'end' });
  return wrap;
}

// Small grey lines showing which tools the AI used (transparency).
function toolLinesHtml(labels) {
  if (!labels?.length) return '';
  return `<div class="mb-2 space-y-0.5">${labels.map((l) => `<div class="text-xs text-slate-500 font-mono">${esc(l)}</div>`).join('')}</div>`;
}

function renderAssistant(result, toolLabels) {
  const cites = (result.citations || []).map((c) => badge(c, 'bg-indigo-50 text-indigo-700')).join(' ');
  const bubble = addBubble(
    'assistant',
    `${toolLinesHtml(toolLabels)}<p class="whitespace-pre-wrap">${esc(result.reply)}</p>${cites ? `<div class="mt-2 flex gap-1 flex-wrap">📖 ${cites}</div>` : ''}`
  );
  if (result.intent === 'PETITION_READY' && result.petition) renderPetitionCard(result.petition, bubble, result.language);
  // Other modules (e.g. js/voice.js) listen to this to read the answer aloud.
  document.dispatchEvent(new CustomEvent('assistant:reply', { detail: { text: result.reply, language: result.language || 'tr' } }));
}

function renderPetitionCard(petition, afterEl, language = 'tr') {
  const card = document.createElement('div');
  card.className = 'bg-white border-2 border-indigo-200 rounded-2xl p-4 space-y-3 text-sm';
  const eligibleBadge =
    petition.eligible === false
      ? badge('Şartlar sağlanmıyor', 'bg-red-100 text-red-700')
      : badge('Ön kontrol: uygun', 'bg-emerald-100 text-emerald-700');
  card.innerHTML = `
    <div class="flex items-center gap-2 flex-wrap">
      <span class="font-semibold">📝 ${esc(petition.typeName)}</span>
      ${badge(petition.article, 'bg-indigo-50 text-indigo-700')} ${eligibleBadge}
    </div>
    <p class="text-slate-600">${esc(petition.eligibilityReason)}</p>
    ${
      petition.requiredDocs?.length
        ? `<div><span class="font-medium">Eklemen gereken belgeler:</span><ul class="list-disc ml-5">${petition.requiredDocs.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>`
        : ''
    }
    <p class="text-slate-500">Karar mercii: ${esc(petition.decidedBy)}</p>
    <textarea class="petitionText w-full border rounded-lg p-3 font-serif text-sm" rows="12">${esc(petition.text)}</textarea>
    ${
      petition.textTranslation
        ? `<details open class="bg-slate-50 rounded-lg p-3"><summary class="cursor-pointer font-medium">🌐 Translation / Çeviri (bilgi amaçlı, resmî metin Türkçedir)</summary><p class="mt-1 whitespace-pre-wrap">${esc(petition.textTranslation)}</p></details>`
        : ''
    }
    ${
      petition.requiredDocs?.length
        ? `<div class="bg-slate-50 rounded-lg p-3 space-y-2">
            <div class="font-medium">📎 Belgeni ekle, yapay zekâ kontrol etsin</div>
            <div class="flex gap-2 flex-wrap">
              <label class="px-3 py-2 rounded-lg border bg-white cursor-pointer">📷 Fotoğraf çek / yükle
                <input type="file" accept="image/*" capture="environment" class="docInput hidden">
              </label>
              <button type="button" class="sampleDocBtn px-3 py-2 rounded-lg border bg-white">Örnek rapor kullan (demo)</button>
              <a href="demo/ornek-rapor.html?ad=${encodeURIComponent(Store.getProfile().name || 'Demo Öğrenci')}" target="_blank" rel="noopener" class="px-3 py-2 text-indigo-600 underline">Örnek raporu ayrı sekmede aç ↗</a>
            </div>
            <p class="text-xs text-slate-500">Demo: gerçek sağlık raporu yükleme; örnek belge kullan.</p>
            <div class="docResult"></div>
          </div>`
        : ''
    }
    <div class="flex gap-2 flex-wrap">
      <button class="submitBtn px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium">Başvuruyu gönder</button>
      <button class="printBtn px-4 py-2 rounded-lg border">Yazdır / PDF</button>
    </div>`;
  afterEl.after(card);
  // Scroll so the answer bubble (with the grey tool lines) is at the top and the card follows below it.
  afterEl.style.scrollMarginTop = '72px';
  afterEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

  card.querySelector('.printBtn').onclick = () => printText(petition.typeName, card.querySelector('.petitionText').value);

  // ----- Attachment: AI reads the document photo and checks it against the petition -----
  let attachment = null;
  async function checkDocument(getImage) {
    // The document is compared with the student's name, so the profile must be filled first.
    if (!Store.getProfile().name) {
      askForProfile('Önce "Öğrenci bilgilerim" bölümüne adını yaz; belge bu isimle karşılaştırılıyor.');
      return;
    }
    // While the AI reads the document, block a second check and the submit button.
    const lockables = card.querySelectorAll('.sampleDocBtn, .docInput, .submitBtn');
    lockables.forEach((el) => (el.disabled = true));
    const out = card.querySelector('.docResult');
    out.innerHTML = '<span class="animate-pulse text-slate-500">Yapay zekâ belgeyi okuyor…</span>';
    try {
      const image = await getImage();
      out.innerHTML = `<div class="flex gap-3 items-center"><img src="${image.thumb}" class="w-24 rounded-lg border"><span class="animate-pulse text-slate-500">Yapay zekâ belgeyi okuyor…</span></div>`;
      const current = { ...petition, text: card.querySelector('.petitionText').value };
      const verification = await DocumentCheck.verify(current, image, Store.getProfile());
      attachment = { thumb: image.thumb, verification };
      out.innerHTML = DocumentCheck.renderResult(verification, image.thumb);
    } catch (err) {
      out.innerHTML = '';
      toast(err.message, 'error');
    } finally {
      lockables.forEach((el) => {
        if (!el.textContent.startsWith('Gönderildi')) el.disabled = false;
      });
    }
  }
  const docInput = card.querySelector('.docInput');
  if (docInput) {
    docInput.onchange = () => docInput.files[0] && checkDocument(() => DocumentCheck.fromFile(docInput.files[0]));
    card.querySelector('.sampleDocBtn').onclick = () => checkDocument(() => DocumentCheck.sampleReport(Store.getProfile()));
  }
  card.querySelector('.submitBtn').onclick = (e) => {
    const profile = Store.getProfile();
    if (!profile.name || !profile.studentNo) {
      askForProfile('Önce "Öğrenci bilgilerim" bölümünü doldur.');
      return;
    }
    // If the profile was filled after the petition was written, replace the "..." placeholders.
    const textarea = card.querySelector('.petitionText');
    textarea.value = textarea.value
      .replace(/Ad Soyad: \.\.\./g, `Ad Soyad: ${profile.name}`)
      .replace(/Öğrenci No: \.\.\./g, `Öğrenci No: ${profile.studentNo}`)
      .replace(/Bölüm: \.\.\./g, `Bölüm: ${profile.department}`)
      .replace(/Bölümünüz \.\.\. numaralı/g, `Bölümünüz ${profile.studentNo} numaralı`);
    // Keep the addressee line in sync with the department in the profile.
    if (profile.department) {
      textarea.value = textarea.value.replace(/^.+ BÖLÜM BAŞKANLIĞINA$/m, `${profile.department.toLocaleUpperCase('tr')} BÖLÜM BAŞKANLIĞINA`);
    }
    // A required document is missing: warn the student, and tell staff honestly (no "approve" suggestion).
    const missingDoc = petition.requiredDocs?.length && !attachment;
    if (missingDoc && !confirm('Gerekli belgeyi eklemedin. Belgesiz başvuru büyük ihtimalle "eksik bilgi" ile geri döner. Yine de gönderilsin mi?')) return;
    const app = Store.addApplication({
      student: profile,
      ...petition,
      ...(missingDoc
        ? { suggestedDecision: 'NEEDS_INFO', suggestedReason: `Gerekli belge eklenmemiş: ${petition.requiredDocs.join(', ')}.` }
        : {}),
      language,
      attachment,
      text: card.querySelector('.petitionText').value,
      conversation: conversation.map((m) => (m.role === 'user' ? m.text : JSON.parse(m.text).reply)),
    });
    e.target.disabled = true;
    e.target.textContent = `Gönderildi: ${app.reference}`;
    e.target.className = 'px-4 py-2 rounded-lg bg-emerald-600 text-white font-medium';
    toast(`Başvurun alındı. Takip no: ${app.reference}`);
  };
}

// True while an answer is being prepared. send() can be called from several places
// (form, suggestion chips, js/voice.js), so the guard lives here, not only on the button.
window.assistantBusy = false;

async function send(text) {
  if (!text.trim() || window.assistantBusy) return;
  window.assistantBusy = true;
  addBubble('user', esc(text));
  conversation.push({ role: 'user', text });
  currentLanguage = detectLanguage(text) || currentLanguage;
  inputEl.value = '';
  // One question at a time: lock the input until the answer arrives.
  inputEl.disabled = true;
  document.getElementById('sendBtn').disabled = true;
  document.getElementById('suggestions').innerHTML = '';
  const thinking = addBubble('assistant', '<div class="tools"></div><span class="animate-pulse text-slate-500">Yönetmelik inceleniyor…</span>');
  const started = Date.now();
  const ticker = setInterval(() => {
    const s = Math.round((Date.now() - started) / 1000);
    thinking.querySelector('span').textContent = `Yönetmelik inceleniyor… ${s} sn`;
  }, 1000);

  // Tool calls appear live in the "thinking" bubble while the AI works.
  const toolLabels = [];
  const onToolCall = (name, args, result) => {
    toolLabels.push(RegulationTools.describe(name, args, result));
    thinking.querySelector('.tools').innerHTML = toolLinesHtml(toolLabels);
  };

  try {
    let result;
    if (!Settings.getApiKey()) {
      result = await Gemini.generateJson({ system: '', messages: [], mock: () => mockReply(text) });
      toolLabels.push(...(result._tools || []));
    } else {
      try {
        // Retrieval step done locally (instant): search the regulation with the student's own words.
        const preSearch = RegulationTools.handlers.search_regulation({ query: text });
        onToolCall('search_regulation', { query: text.slice(0, 40) }, preSearch);
        result = await Gemini.generateWithTools({
          system: buildSystemPrompt(true, preSearch),
          fast: true,
          maxSteps: 4,
          messages: conversation,
          declarations: RegulationTools.declarations,
          handlers: RegulationTools.handlers,
          onToolCall,
        });
      } catch (toolErr) {
        if (/geçersiz/.test(toolErr.message)) throw toolErr;
        // Fallback: the old way (whole regulation in the prompt), so the demo never breaks.
        console.warn('[Tools] fallback to full-text prompt:', toolErr.message);
        toolLabels.push('⚠️ Araçlar yanıt vermedi, yönetmeliğin tamamı kullanıldı');
        result = await Gemini.generateJson({ system: buildSystemPrompt(false), messages: conversation, mock: () => mockReply(text) });
      }
    }
    thinking.remove();
    delete result._tools;
    result.language = currentLanguage !== 'tr' ? currentLanguage : result.language || 'tr';
    // Models sometimes return a string where we expect a list; normalise so the UI never breaks.
    result.reply = String(result.reply ?? '');
    result.citations = toList(result.citations);
    if (result.petition) result.petition.requiredDocs = toList(result.petition.requiredDocs);
    conversation.push({ role: 'assistant', text: JSON.stringify(result) });
    renderAssistant(result, toolLabels);
  } catch (err) {
    thinking.remove();
    conversation.pop();
    addBubble('assistant', `<span class="text-red-600">Bir hata oluştu: ${esc(err.message)}</span>`);
  } finally {
    clearInterval(ticker);
    window.assistantBusy = false;
    inputEl.disabled = false;
    document.getElementById('sendBtn').disabled = false;
    // On phones focusing would open the keyboard and jump the page; only refocus on desktop.
    if (!matchMedia('(pointer: coarse)').matches) inputEl.focus({ preventScroll: true });
  }
}

document.getElementById('chatForm').onsubmit = (e) => {
  e.preventDefault();
  send(inputEl.value);
};

function renderSuggestions() {
  const items = [
    'Devamsızlık sınırı kaç hafta?',
    // Contains everything a petition needs (course, exam date, report dates), so the AI can write it in one turn.
    'I had a medical report from 24 to 26 November and missed my Data Structures midterm on 25 November. Please prepare my petition.',
    '24-26 Kasım raporluydum, 25 Kasım\'daki Veri Yapıları vizesine giremedim. Dilekçemi hazırlar mısın?',
    'Kayıt dondurmak istiyorum',
    'Final notuma itiraz etmek istiyorum',
  ];
  const box = document.getElementById('suggestions');
  box.innerHTML = items.map((s) => `<button class="text-xs px-3 py-1.5 rounded-full bg-white border hover:border-indigo-400">${esc(s)}</button>`).join('');
  box.querySelectorAll('button').forEach((b) => (b.onclick = () => send(b.textContent)));
}

// ---------- My applications ----------
function renderMyApplications() {
  const profile = Store.getProfile();
  if (!profile.studentNo) {
    document.getElementById('mineTab').innerHTML = '<p class="text-sm text-slate-500">Başvurularını görmek için önce "Öğrenci bilgilerim" bölümünü doldur.</p>';
    return;
  }
  const apps = Store.listApplications().filter((a) => a.student?.studentNo === profile.studentNo);
  const el = document.getElementById('mineTab');
  if (!apps.length) {
    el.innerHTML = '<p class="text-sm text-slate-500">Henüz başvurun yok. Asistan sekmesinden başvuru oluşturabilirsin.</p>';
    return;
  }
  el.innerHTML = apps
    .map(
      (a) => `
    <div class="bg-white border rounded-2xl p-4 text-sm space-y-1">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-semibold">${esc(a.typeName)}</span>
        ${badge(STATUS_LABEL[a.status], STATUS_CLASS[a.status])}
        <span class="text-slate-400 ml-auto">${esc(a.reference)} · ${formatDate(a.createdAt)}</span>
      </div>
      <p class="text-slate-600">${esc(a.summary)}</p>
      ${a.staffReply ? `<div class="mt-2 bg-slate-50 rounded-lg p-3 whitespace-pre-wrap"><span class="font-medium">Öğrenci işlerinin yanıtı:</span>\n${esc(a.staffReply)}</div>` : ''}
    </div>`
    )
    .join('');
}

// ---------- Start ----------
loadProfile();
showTab('chat');
addBubble('assistant', `Merhaba! Ben ${esc(UNIVERSITY_NAME)} öğrenci işleri asistanıyım. Yönetmelikle ilgili sorularını cevaplayabilir, durumunu anlatırsan süreni kontrol edip dilekçeni hazırlayabilirim.`);
renderSuggestions();
