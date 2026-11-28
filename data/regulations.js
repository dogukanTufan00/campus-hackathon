// Sample knowledge base. This is an EXAMPLE regulation written for the demo,
// not the official text of any real university.

const UNIVERSITY_NAME = 'Örnek Üniversitesi';

const REGULATION_TEXT = `
ÖRNEK ÜNİVERSİTESİ ÖN LİSANS VE LİSANS EĞİTİM-ÖĞRETİM VE SINAV YÖNETMELİĞİ (ÖRNEK METİN)

Madde 10 - Ders ekleme ve bırakma: Öğrenci, akademik takvimde belirtilen ekle-bırak haftasında danışman onayıyla ders ekleyip bırakabilir. Bu süre dışında ders ekleme/bırakma yapılamaz; ancak belgelenmiş zorunlu hâllerde bölüm başkanlığına dilekçe ile başvurulabilir.

Madde 15 - Devam zorunluluğu: Teorik derslerin en az %70'ine, uygulamalı derslerin en az %80'ine devam zorunludur. Devam şartını sağlamayan öğrenci o dersin final ve bütünleme sınavına giremez ve dersten DZ (devamsız) notu alır. Sağlık raporları devamsızlığı ortadan kaldırmaz, yalnızca sınav mazereti için kullanılır.

Madde 20 - Mazeret sınavı: Haklı ve geçerli mazereti nedeniyle ara sınava (vize) giremeyen öğrenci, mazeretini belgeleyen evrakla (sağlık raporu, resmî görev yazısı, ölüm belgesi vb.) birlikte mazeretin bitiminden itibaren en geç 5 iş günü içinde fakülte/bölüm sekreterliğine dilekçe ile başvurur. Mazeret, fakülte yönetim kurulunca kabul edilirse öğrenci mazeret sınavına alınır. Final ve bütünleme sınavları için mazeret sınavı yapılmaz.

Madde 21 - Bütünleme sınavı: Final sınavına girme hakkı olup dersten FF, FD veya DD alan ya da final sınavına girmeyen öğrenci bütünleme sınavına girebilir. Bütünleme notu final notunun yerine geçer.

Madde 23 - Sınav sonuçlarına itiraz: Öğrenci, sınav sonuçlarının ilanından itibaren 5 iş günü içinde ilgili bölüm başkanlığına dilekçe ile maddi hata itirazında bulunabilir. İtiraz, dersin öğretim elemanınca incelenir ve sonuç en geç 10 iş günü içinde öğrenciye bildirilir.

Madde 30 - Kayıt dondurma: Öğrenci; sağlık, askerlik, ailevi veya ekonomik zorunlu sebeplerle, gerekçesini belgeleyerek, öğrenim süresi boyunca en fazla iki yarıyıl kayıt dondurabilir. Başvuru, akademik takvimde belirtilen kayıt dondurma son tarihine kadar yapılır; ani hastalık gibi sonradan doğan durumlarda dönem içinde de başvurulabilir. Karar fakülte yönetim kurulunca verilir.

Madde 35 - Kayıt silme (ilişik kesme): Kendi isteğiyle kaydını sildirmek isteyen öğrenci, öğrenci işleri daire başkanlığına yazılı başvuru yapar. Kütüphane ve bölümle ilişiği olmadığını gösteren ilişik kesme formu tamamlanır.

Madde 40 - Muafiyet ve intibak: Daha önce başka bir yükseköğretim kurumunda başarılı olunan derslerden muafiyet için, kayıttan itibaren ilk iki hafta içinde transkript ve onaylı ders içerikleriyle bölüm başkanlığına başvurulur. Muafiyet ve intibak komisyonu ders içeriklerini karşılaştırarak karar önerir.

Madde 45 - Mezuniyet: Öğrencinin mezun olabilmesi için programdaki tüm zorunlu ve seçmeli dersleri başarması, toplam 240 AKTS'yi tamamlaması ve genel not ortalamasının (GNO) en az 2.00 olması gerekir.

Madde 50 - Çift anadal: GNO'su en az 3.00 olan ve bulunduğu sınıfın ilk %20'sinde yer alan öğrenci çift anadal programına başvurabilir.

Madde 55 - Belge talepleri: Öğrenci belgesi ve transkript e-Devlet üzerinden alınabilir. Islak imzalı belge ve onaylı ders içeriği için öğrenci işlerine dilekçe verilir.
`;

const ACADEMIC_CALENDAR = `
2026-2027 GÜZ DÖNEMİ AKADEMİK TAKVİMİ (ÖRNEK)
- Derslerin başlaması: 28 Eylül 2026
- Ekle-bırak haftası: 5-9 Ekim 2026
- Kayıt dondurma son başvuru: 23 Ekim 2026
- Ara sınavlar (vize): 16-27 Kasım 2026
- Derslerin sona ermesi: 1 Ocak 2027
- Final sınavları: 4-15 Ocak 2027
- Final notlarının ilanı: 19 Ocak 2027
- Bütünleme sınavları: 25-29 Ocak 2027
- Bahar dönemi derslerin başlaması: 15 Şubat 2027
- Resmî tatil: 29 Ekim 2026 (Cumhuriyet Bayramı), 1 Ocak 2027 (Yılbaşı)
`;

// Petition types the student assistant can prepare.
const PETITION_TYPES = [
  { id: 'MAKEUP_EXAM', name: 'Mazeret sınavı başvurusu', article: 'Madde 20', requiredDocs: ['Sağlık raporu veya mazeret belgesi'], decidedBy: 'Fakülte Yönetim Kurulu' },
  { id: 'GRADE_APPEAL', name: 'Sınav sonucuna itiraz', article: 'Madde 23', requiredDocs: [], decidedBy: 'Bölüm Başkanlığı' },
  { id: 'REGISTRATION_FREEZE', name: 'Kayıt dondurma', article: 'Madde 30', requiredDocs: ['Gerekçeyi gösteren belge (rapor, askerlik belgesi vb.)'], decidedBy: 'Fakülte Yönetim Kurulu' },
  { id: 'LATE_ADD_DROP', name: 'Süre dışı ders ekleme/bırakma', article: 'Madde 10', requiredDocs: ['Zorunlu hâli gösteren belge'], decidedBy: 'Bölüm Başkanlığı' },
  { id: 'COURSE_EXEMPTION', name: 'Ders muafiyeti', article: 'Madde 40', requiredDocs: ['Transkript', 'Onaylı ders içerikleri'], decidedBy: 'Muafiyet ve İntibak Komisyonu' },
  { id: 'WITHDRAWAL', name: 'Kayıt silme (ilişik kesme)', article: 'Madde 35', requiredDocs: ['İlişik kesme formu'], decidedBy: 'Öğrenci İşleri Daire Başkanlığı' },
  { id: 'DOCUMENT_REQUEST', name: 'Islak imzalı belge / onaylı ders içeriği talebi', article: 'Madde 55', requiredDocs: [], decidedBy: 'Öğrenci İşleri Daire Başkanlığı' },
  { id: 'OTHER', name: 'Diğer', article: '-', requiredDocs: [], decidedBy: 'Öğrenci İşleri Daire Başkanlığı' },
];

// Units a rectorate clerk can route incoming documents to.
const UNITS = [
  'Genel Sekreterlik',
  'Rektörlük Özel Kalem',
  'Öğrenci İşleri Daire Başkanlığı',
  'Personel Daire Başkanlığı',
  'İdari ve Mali İşler Daire Başkanlığı',
  'Strateji Geliştirme Daire Başkanlığı',
  'Sağlık, Kültür ve Spor Daire Başkanlığı',
  'Bilgi İşlem Daire Başkanlığı',
  'Yapı İşleri ve Teknik Daire Başkanlığı',
  'Kütüphane ve Dokümantasyon Daire Başkanlığı',
  'Hukuk Müşavirliği',
  'Uluslararası İlişkiler Ofisi',
  'İlgili Fakülte Dekanlığı',
];
