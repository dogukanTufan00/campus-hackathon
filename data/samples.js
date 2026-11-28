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

const SAMPLE_DOCUMENTS = [
  {
    label: 'Bakanlıktan burs bilgisi talebi',
    sender: 'Örnek Bakanlığı Yükseköğretim Genel Müdürlüğü',
    subject: 'Burslu öğrenci bilgilerinin gönderilmesi',
    body: 'İlgi: 14.11.2026 tarihli toplantı.\n\nÜniversitenizde 2026-2027 eğitim-öğretim yılında kurum bursu alan lisans öğrencilerinin sayısı, burs türleri ve aylık toplam burs tutarlarının fakülte bazında hazırlanarak en geç 10.12.2026 tarihine kadar Genel Müdürlüğümüze gönderilmesini rica ederim.',
  },
  {
    label: 'Fakülteden laboratuvar arızası',
    sender: 'Mühendislik Fakültesi Dekanlığı',
    subject: 'Bilgisayar laboratuvarı klima ve elektrik arızası',
    body: 'Fakültemiz B blok 204 numaralı bilgisayar laboratuvarında klima sistemi çalışmamakta, ayrıca iki prizde kısa devre görülmüştür. Laboratuvarda final sınavları yapılacağından arızanın acilen giderilmesi hususunda gereğini arz ederim.',
  },
  {
    label: 'Personel yıllık izin talebi',
    sender: 'Kütüphane ve Dokümantasyon Daire Başkanlığı',
    subject: 'Personel yıllık izin talebi',
    body: 'Daire Başkanlığımızda görevli bir memurun 22.12.2026 - 02.01.2027 tarihleri arasında 8 iş günü yıllık izin talebi ekte sunulmuştur. Bilgilerinizi ve gereğini arz ederim.\n\nEk: İzin formu (1 sayfa)',
  },
  {
    label: 'Erasmus değişim öğrencisi kabulü',
    sender: 'Örnek Ülke Partner Üniversitesi Uluslararası Ofis',
    subject: 'Erasmus+ değişim öğrencisi kabul talebi',
    body: '20.11.2026 tarihli ve 2026/88 sayılı yazı ile partner üniversitemizden 3 öğrencinin 2027 bahar döneminde Bilgisayar Mühendisliği bölümünüzde Erasmus+ değişim öğrencisi olarak eğitim alması talep edilmiştir. Kabul mektuplarının en geç 15.12.2026 tarihine kadar gönderilmesini rica ederiz.',
  },
  {
    label: 'Yemekhane ihalesi itiraz dilekçesi',
    sender: 'Örnek Gıda Ltd. Şti.',
    subject: 'Merkez yemekhane yemek hizmeti ihalesine itiraz',
    body: 'Üniversitenizce 18.11.2026 tarihinde yapılan merkez yemekhane yemek hizmeti alım ihalesinde teklifimiz aşırı düşük bulunarak değerlendirme dışı bırakılmıştır. Kararın yeniden incelenmesini, aksi hâlde yasal yollara başvuracağımızı bildiririz. Cevabınızın en geç 05.12.2026 tarihine kadar tarafımıza iletilmesini rica ederiz.',
  },
];
