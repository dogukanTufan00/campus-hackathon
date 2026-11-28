// Tools the AI can call (function calling).
// Instead of pasting the whole regulation into every prompt, the model asks for
// only what it needs: a search, one article, the calendar, or an exact date calculation.
// Date math is done here in code, not guessed by the model.

const RegulationTools = (() => {
  // Split the regulation text into articles: { number, title, text }.
  const ARTICLES = REGULATION_TEXT.split('\n')
    .map((line) => line.match(/^Madde (\d+) - ([^:]+): (.+)$/))
    .filter(Boolean)
    .map(([, number, title, text]) => ({ number: Number(number), title: title.trim(), text: text.trim() }));

  // Official holidays (weekends are skipped separately).
  const HOLIDAYS = ['2026-10-29', '2027-01-01', '2027-04-23', '2027-05-01', '2027-05-19', '2027-07-15'];

  const lower = (s) => s.toLocaleLowerCase('tr');

  // Turkish adds suffixes (bütünleme, bütünlemeye...), so we compare word stems (first 5 letters).
  function stems(text) {
    return lower(text)
      .split(/[^a-zçğıöşü0-9]+/)
      .filter((w) => w.length >= 3)
      .map((w) => w.slice(0, 5));
  }

  // International students write in English; map common words to the Turkish terms in the regulation.
  const SYNONYMS = {
    'make-up': 'mazeret', makeup: 'mazeret', sick: 'mazeret rapor', ill: 'mazeret rapor', medical: 'rapor sağlık',
    report: 'rapor', missed: 'mazeret giremeyen', midterm: 'ara sınav vize', exam: 'sınav', final: 'final',
    resit: 'bütünleme', retake: 'bütünleme', attendance: 'devam devamsız', absence: 'devam devamsız',
    freeze: 'kayıt dondurma', 'leave': 'kayıt dondurma', appeal: 'itiraz', objection: 'itiraz', grade: 'not sınav sonuç',
    exemption: 'muafiyet', transfer: 'muafiyet intibak', withdraw: 'kayıt silme', graduation: 'mezuniyet',
    'double': 'çift anadal', major: 'anadal', add: 'ekleme', drop: 'bırakma', transcript: 'belge transkript', document: 'belge',
  };
  function expandQuery(query) {
    const extra = lower(query)
      .split(/[^a-zçğıöşü-]+/)
      .map((w) => SYNONYMS[w])
      .filter(Boolean);
    return `${query} ${extra.join(' ')}`;
  }

  function searchRegulation({ query }) {
    const queryStems = [...new Set(stems(expandQuery(query || '')))];
    const scored = ARTICLES.map((a) => {
      const titleStems = stems(a.title);
      const textStems = stems(a.text);
      let score = 0;
      queryStems.forEach((q) => {
        score += titleStems.filter((s) => s === q).length * 3;
        score += textStems.filter((s) => s === q).length;
      });
      return { ...a, score };
    })
      .filter((a) => a.score > 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, 3);

    if (!scored.length) {
      return {
        found: false,
        message: 'Eşleşen madde yok. Mevcut madde başlıkları aşağıda.',
        articles: ARTICLES.map((a) => `Madde ${a.number} - ${a.title}`),
      };
    }
    return { found: true, articles: scored.map((a) => `Madde ${a.number} - ${a.title}: ${a.text}`) };
  }

  function getArticle({ number }) {
    const a = ARTICLES.find((x) => x.number === Number(number));
    return a ? { article: `Madde ${a.number} - ${a.title}: ${a.text}` } : { error: `Madde ${number} bulunamadı.` };
  }

  function getAcademicCalendar() {
    return { calendar: ACADEMIC_CALENDAR.trim() };
  }

  // --- Business-day math ---
  const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseIso = (s) => {
    const [y, m, d] = String(s).split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const isBusinessDay = (d) => d.getDay() !== 0 && d.getDay() !== 6 && !HOLIDAYS.includes(toIso(d));

  function addBusinessDays({ start_date, days }) {
    const date = parseIso(start_date);
    if (isNaN(date)) return { error: 'Tarih YYYY-MM-DD biçiminde olmalı.' };
    let left = Number(days);
    while (left > 0) {
      date.setDate(date.getDate() + 1);
      if (isBusinessDay(date)) left--;
    }
    return { start_date, business_days: Number(days), deadline: toIso(date), deadline_text: date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }) };
  }

  function businessDaysBetween({ from_date, to_date }) {
    const from = parseIso(from_date);
    const to = parseIso(to_date);
    if (isNaN(from) || isNaN(to)) return { error: 'Tarihler YYYY-MM-DD biçiminde olmalı.' };
    let count = 0;
    const d = new Date(from);
    while (d < to) {
      d.setDate(d.getDate() + 1);
      if (isBusinessDay(d)) count++;
    }
    return { from_date, to_date, business_days: count };
  }

  // Descriptions the model reads to decide which tool to call.
  const declarations = [
    {
      name: 'search_regulation',
      description: 'Yönetmelikte anahtar kelimeyle arama yapar, en ilgili en fazla 3 maddeyi döndürür. Yönetmelikle ilgili her soruda önce bunu kullan.',
      parameters: { type: 'OBJECT', properties: { query: { type: 'STRING', description: 'Aranacak kelimeler, ör. "mazeret sınavı rapor"' } }, required: ['query'] },
    },
    {
      name: 'get_article',
      description: 'Numarası bilinen bir yönetmelik maddesinin tam metnini getirir.',
      parameters: { type: 'OBJECT', properties: { number: { type: 'INTEGER', description: 'Madde numarası' } }, required: ['number'] },
    },
    {
      name: 'get_academic_calendar',
      description: 'Güncel akademik takvimi (sınav haftaları, son başvuru tarihleri, tatiller) döndürür.',
    },
    {
      name: 'add_business_days',
      description: 'Bir tarihe iş günü ekler; hafta sonları ve resmî tatiller sayılmaz. Son başvuru tarihi hesaplarken MUTLAKA bunu kullan, kendin hesaplama.',
      parameters: {
        type: 'OBJECT',
        properties: { start_date: { type: 'STRING', description: 'YYYY-MM-DD' }, days: { type: 'INTEGER', description: 'Eklenecek iş günü' } },
        required: ['start_date', 'days'],
      },
    },
    {
      name: 'business_days_between',
      description: 'İki tarih arasında kaç iş günü geçtiğini hesaplar (hafta sonu ve tatiller hariç).',
      parameters: {
        type: 'OBJECT',
        properties: { from_date: { type: 'STRING', description: 'YYYY-MM-DD' }, to_date: { type: 'STRING', description: 'YYYY-MM-DD' } },
        required: ['from_date', 'to_date'],
      },
    },
  ];

  const handlers = {
    search_regulation: searchRegulation,
    get_article: getArticle,
    get_academic_calendar: getAcademicCalendar,
    add_business_days: addBusinessDays,
    business_days_between: businessDaysBetween,
  };

  // Short Turkish label shown in the chat for each tool call (transparency for the user).
  function describe(name, args, result) {
    switch (name) {
      case 'search_regulation': {
        const found = (result.articles || []).filter(() => result.found).map((a) => a.split(' - ')[0]).join(', ');
        return `🔎 Yönetmelikte arandı: "${args.query}"${found ? ` → ${found}` : ' → sonuç yok'}`;
      }
      case 'get_article':
        return `📖 Madde ${args.number} okundu`;
      case 'get_academic_calendar':
        return '📅 Akademik takvime bakıldı';
      case 'add_business_days':
        return `🧮 ${args.start_date} + ${args.days} iş günü = ${result.deadline || '?'}`;
      case 'business_days_between':
        return `🧮 ${args.from_date} → ${args.to_date}: ${result.business_days ?? '?'} iş günü`;
      default:
        return `🔧 ${name}`;
    }
  }

  return { declarations, handlers, describe, ARTICLES };
})();
