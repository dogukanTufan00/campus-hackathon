// Sample records so the staff and rectorate panels have data during the demo.
// All names and institutions here are fictional.

const SAMPLE_APPLICATIONS = [
  {
    student: { name: 'Deniz Kaya', studentNo: '2023001045', department: 'Elektrik-Elektronik Mühendisliği' },
    typeId: 'GRADE_APPEAL', typeName: 'Sınav sonucuna itiraz', article: 'Madde 23', eligible: true,
    eligibilityReason: 'Vize notları 26 Kasım 2026\'da ilan edildi; 5 iş günlük süre 3 Aralık 2026\'da doluyor.',
    requiredDocs: [], summary: 'Devre Analizi vizesinde 3. sorunun puanının toplama eklenmediğini düşünen öğrenci maddi hata itirazında bulunuyor.',
    priority: 'MEDIUM', decidedBy: 'Bölüm Başkanlığı', suggestedDecision: 'APPROVE',
    suggestedReason: 'Süresinde yapılmış maddi hata itirazı; öğretim elemanına iletilmeli.',
    text: 'ÖRNEK ÜNİVERSİTESİ\nELEKTRİK-ELEKTRONİK MÜHENDİSLİĞİ BÖLÜM BAŞKANLIĞINA\n\nBölümünüz 2023001045 numaralı öğrencisiyim. Devre Analizi dersinin ara sınavında 3. sorunun puanının toplama eklenmediğini düşünüyorum. Sınav kâğıdımın yeniden incelenmesi hususunda;\n\nGereğinin yapılmasını arz ederim.\n\nAd Soyad: Deniz Kaya\nİmza:',
  },
  {
    student: { name: 'Ece Arslan', studentNo: '2022003310', department: 'İşletme' },
    typeId: 'REGISTRATION_FREEZE', typeName: 'Kayıt dondurma', article: 'Madde 30', eligible: false,
    eligibilityReason: 'Güz dönemi kayıt dondurma son tarihi 23 Ekim 2026 idi; gerekçe ekonomik ve sonradan doğan ani bir durum değil.',
    requiredDocs: ['Gerekçeyi gösteren belge'], summary: 'Ekonomik nedenlerle bu dönem kayıt dondurmak isteyen öğrenci; süre geçmiş.',
    priority: 'MEDIUM', decidedBy: 'Fakülte Yönetim Kurulu', suggestedDecision: 'REJECT',
    suggestedReason: 'Son başvuru tarihi geçmiş; Madde 30\'daki istisna (ani hastalık vb.) kapsamında değil. Bahar dönemi için başvurabilir.',
    text: 'ÖRNEK ÜNİVERSİTESİ\nİKTİSADİ VE İDARİ BİLİMLER FAKÜLTESİ DEKANLIĞINA\n\nFakülteniz İşletme bölümü 2022003310 numaralı öğrencisiyim. Ekonomik sebeplerle 2026-2027 güz yarıyılında kaydımın dondurulması hususunda;\n\nGereğinin yapılmasını arz ederim.\n\nAd Soyad: Ece Arslan\nİmza:',
  },
  {
    student: { name: 'Mert Demir', studentNo: '2024002201', department: 'Bilgisayar Mühendisliği' },
    typeId: 'DOCUMENT_REQUEST', typeName: 'Islak imzalı belge / onaylı ders içeriği talebi', article: 'Madde 55', eligible: true,
    eligibilityReason: 'Belge talepleri için süre sınırı yok.',
    requiredDocs: [], summary: 'Erasmus başvurusu için İngilizce onaylı ders içeriği isteniyor.',
    priority: 'LOW', decidedBy: 'Öğrenci İşleri Daire Başkanlığı', suggestedDecision: 'APPROVE',
    suggestedReason: 'Rutin belge talebi.',
    text: 'ÖRNEK ÜNİVERSİTESİ\nÖĞRENCİ İŞLERİ DAİRE BAŞKANLIĞINA\n\nErasmus başvurumda kullanılmak üzere aldığım derslerin İngilizce onaylı ders içeriklerinin tarafıma verilmesi hususunda;\n\nGereğinin yapılmasını arz ederim.\n\nAd Soyad: Mert Demir\nİmza:',
  },
];

// Already decided applications from the last weeks, so statistics and AI insights have data.
// [type index in PETITION_TYPES, department, status, eligible, days ago, student name, AI suggestion]
const SAMPLE_HISTORY = [
  [0, 'Bilgisayar Mühendisliği', 'APPROVED', true, 3, 'Ali Çelik', 'APPROVE'],
  [0, 'Bilgisayar Mühendisliği', 'APPROVED', true, 3, 'Zeynep Aksoy', 'APPROVE'],
  [0, 'Elektrik-Elektronik Mühendisliği', 'REJECTED', false, 4, 'Burak Şahin', 'REJECT'],
  [0, 'İşletme', 'APPROVED', true, 5, 'Elif Koç', 'APPROVE'],
  [0, 'Makine Mühendisliği', 'NEEDS_INFO', true, 5, 'Can Yıldız', 'NEEDS_INFO'],
  [1, 'Bilgisayar Mühendisliği', 'APPROVED', true, 2, 'Selin Öztürk', 'APPROVE'],
  [1, 'İşletme', 'REJECTED', false, 6, 'Emre Aydın', 'REJECT'],
  [2, 'Hukuk', 'REJECTED', false, 9, 'Ayşe Polat', 'REJECT'],
  [2, 'Makine Mühendisliği', 'APPROVED', true, 12, 'Kerem Arslan', 'NEEDS_INFO'],
  [3, 'Bilgisayar Mühendisliği', 'REJECTED', false, 15, 'Derya Güneş', 'REJECT'],
  [4, 'Elektrik-Elektronik Mühendisliği', 'APPROVED', true, 18, 'Oğuz Kara', 'APPROVE'],
  [6, 'İşletme', 'APPROVED', true, 7, 'Melis Doğan', 'APPROVE'],
].map(([typeIndex, department, status, eligible, daysAgo, name, suggestion], i) => {
  const t = PETITION_TYPES[typeIndex];
  return {
    student: { name, studentNo: `20230${String(1100 + i)}`, department },
    typeId: t.id, typeName: t.name, article: t.article, decidedBy: t.decidedBy, requiredDocs: t.requiredDocs,
    eligible, priority: typeIndex <= 1 ? 'HIGH' : 'MEDIUM', status, suggestedDecision: suggestion,
    eligibilityReason: eligible ? 'Süre ve şartlar sağlanıyor.' : 'Başvuru süresi geçmiş.',
    suggestedReason: eligible ? 'Şartlar sağlanıyor.' : 'Süre geçtiği için şart sağlanmıyor.',
    summary: `${t.name} talebi (${department}).`,
    text: '(geçmiş örnek başvuru)',
    staffReply: status === 'APPROVED' ? 'Başvurunuz uygun bulunmuştur.' : status === 'REJECTED' ? 'Başvurunuz süre şartını sağlamadığı için uygun görülmemiştir.' : 'Eksik belgenizi iletmeniz gerekmektedir.',
    createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
  };
});

// `paper` describes how each sample looks as a printed letter (letterhead, number, date, signature,
// attachments). It is used to draw the sample "scanned" documents in demo/ornek-evrak.html.
const SAMPLE_DOCUMENTS = [
  {
    label: 'Bakanlıktan burs bilgisi talebi',
    sender: 'Örnek Bakanlığı Yükseköğretim Genel Müdürlüğü',
    subject: 'Burslu öğrenci bilgilerinin gönderilmesi',
    body: 'İlgi: 14.11.2026 tarihli toplantı.\n\nÜniversitenizde 2026-2027 eğitim-öğretim yılında kurum bursu alan lisans öğrencilerinin sayısı, burs türleri ve aylık toplam burs tutarlarının fakülte bazında hazırlanarak en geç 10.12.2026 tarihine kadar Genel Müdürlüğümüze gönderilmesini rica ederim.',
    paper: {
      letterhead: ['T.C.', 'ÖRNEK BAKANLIĞI', 'Yükseköğretim Genel Müdürlüğü'],
      number: 'E-98765432-302.01-2026/5521', date: '24.11.2026', to: 'ÖRNEK ÜNİVERSİTESİ REKTÖRLÜĞÜNE',
      signer: ['Genel Müdür (Örnek)', 'e-imzalıdır'], attachments: [],
    },
  },
  {
    label: 'Fakülteden laboratuvar arızası',
    sender: 'Mühendislik Fakültesi Dekanlığı',
    subject: 'Bilgisayar laboratuvarı klima ve elektrik arızası',
    body: 'Fakültemiz B blok 204 numaralı bilgisayar laboratuvarında klima sistemi çalışmamakta, ayrıca iki prizde kısa devre görülmüştür. Laboratuvarda final sınavları yapılacağından arızanın acilen giderilmesi hususunda gereğini arz ederim.',
    paper: {
      letterhead: ['T.C.', 'ÖRNEK ÜNİVERSİTESİ', 'MÜHENDİSLİK FAKÜLTESİ DEKANLIĞI'],
      number: 'E-12345678-010-2026/417', date: '25.11.2026', to: 'REKTÖRLÜK MAKAMINA',
      signer: ['Dekan (Örnek)', 'e-imzalıdır'], attachments: ['Arıza tespit tutanağı (1 sayfa)'],
    },
  },
  {
    label: 'Personel yıllık izin talebi',
    sender: 'Kütüphane ve Dokümantasyon Daire Başkanlığı',
    subject: 'Personel yıllık izin talebi',
    body: 'Daire Başkanlığımızda görevli bir memurun 22.12.2026 - 02.01.2027 tarihleri arasında 8 iş günü yıllık izin talebi ekte sunulmuştur. Bilgilerinizi ve gereğini arz ederim.\n\nEk: İzin formu (1 sayfa)',
    paper: {
      letterhead: ['T.C.', 'ÖRNEK ÜNİVERSİTESİ', 'Kütüphane ve Dokümantasyon Daire Başkanlığı'],
      number: 'E-11223344-903.02-2026/88', date: '26.11.2026', to: 'REKTÖRLÜK MAKAMINA',
      signer: ['Daire Başkanı (Örnek)', 'e-imzalıdır'], attachments: ['İzin formu (1 sayfa)'],
    },
  },
  {
    label: 'Erasmus değişim öğrencisi kabulü',
    sender: 'Örnek Ülke Partner Üniversitesi Uluslararası Ofis',
    subject: 'Erasmus+ değişim öğrencisi kabul talebi',
    body: '20.11.2026 tarihli ve 2026/88 sayılı yazı ile partner üniversitemizden 3 öğrencinin 2027 bahar döneminde Bilgisayar Mühendisliği bölümünüzde Erasmus+ değişim öğrencisi olarak eğitim alması talep edilmiştir. Kabul mektuplarının en geç 15.12.2026 tarihine kadar gönderilmesini rica ederiz.',
    paper: {
      letterhead: ['ÖRNEK ÜLKE PARTNER ÜNİVERSİTESİ', 'International Office / Uluslararası Ofis'],
      number: '2026/88', date: '20.11.2026', to: 'ÖRNEK ÜNİVERSİTESİ REKTÖRLÜĞÜNE',
      signer: ['Erasmus+ Koordinatörü (Örnek)', 'imza'], attachments: ['Öğrenci listesi (1 sayfa)', 'Learning Agreement formları (3 adet)'],
    },
  },
  {
    label: 'Yemekhane ihalesi itiraz dilekçesi',
    sender: 'Örnek Gıda Ltd. Şti.',
    subject: 'Merkez yemekhane yemek hizmeti ihalesine itiraz',
    body: 'Üniversitenizce 18.11.2026 tarihinde yapılan merkez yemekhane yemek hizmeti alım ihalesinde teklifimiz aşırı düşük bulunarak değerlendirme dışı bırakılmıştır. Kararın yeniden incelenmesini, aksi hâlde yasal yollara başvuracağımızı bildiririz. Cevabınızın en geç 05.12.2026 tarihine kadar tarafımıza iletilmesini rica ederiz.',
    paper: {
      letterhead: ['ÖRNEK GIDA LTD. ŞTİ.', 'Örnek Mah. Örnek Cad. No: 1 · Örnek İli'],
      number: null, date: '27.11.2026', to: 'ÖRNEK ÜNİVERSİTESİ REKTÖRLÜĞÜNE',
      signer: ['Şirket Yetkilisi (Örnek)', 'Kaşe / İmza'], attachments: ['İhale teklif mektubu sureti (2 sayfa)'],
    },
  },
];
