# Demo kiti — sunumda kullanılacak hazır malzemeler

Konuşma metni ve ana senaryo: `docs/SUNUM.md` (Salih). Bu dosya: **elde hazır olması gereken her şey** +
jüri "kendi örneğimizi deneyelim" derse kullanılacak kopyala-yapıştır metinler.
Tüm kişi, kurum ve belgeler **kurgusal / örnektir**.

## 1. Sunumdan önce hazırla (10 dk)

| # | Ne | Nerede / nasıl |
|---|---|---|
| 1 | Site açık, Gemini bağlı | Sunum bilgisayarı, Chrome/Edge. Ctrl+F5 → ⚙ → anahtar → "Gemini bağlı" |
| 2 | Temiz veri | ⚙ → "Tüm demo verisini sil" (personel paneli açılınca örnekler kendiliğinden gelir) |
| 3 | Öğrenci profili | Ad: **Demo Öğrenci** · No: **2023000001** · Bölüm: **Bilgisayar Mühendisliği** → Kaydet |
| 4 | Örnek rapor (kâğıt/ekran) | `demo/ornek-rapor.html` → ad alanına profildeki adı yaz → **Yazdır**. Yazıcı yoksa ikinci ekranda/tablette aç |
| 5 | Telefon (opsiyonel "wow") | Android Chrome'da siteyi aç, aynı anahtar + aynı profil. Canlıda raporun fotoğrafını çekeceğiz |
| 6 | Sekmeler | Giriş · Öğrenci · Öğrenci İşleri · Rektörlük (sırayla) |
| 7 | Yedek video | Aşağıdaki akışın 1,5 dk ekran kaydı masaüstünde |

Canlı site: https://dogukantufan00.github.io/campus-hackathon/
Örnek rapor: https://dogukantufan00.github.io/campus-hackathon/demo/ornek-rapor.html?ad=Demo%20%C3%96%C4%9Frenci
Örnek resmî evrak (rektörlük taraması için): https://dogukantufan00.github.io/campus-hackathon/demo/ornek-evrak.html
(İkisine de uygulamadaki "…ayrı sekmede aç ↗" bağlantılarından ulaşılabilir.)

## 2. Öğrenci ekranı

**Ana akış:** hazır soru düğmesi
> 24-26 Kasım raporluydum, 25 Kasım'daki Veri Yapıları vizesine giremedim. Dilekçemi hazırlar mısın?

Gösterilecekler: gri araç satırları (🔎 Madde 20, 🧮 +5 iş günü), "Ön kontrol: uygun", Türkçe resmî dilekçe.

**Belge — iki seçenek:**
- Güvenli: **"Örnek rapor kullan (demo)"** düğmesi.
- Etkileyici: telefonda **"📷 Fotoğraf çek / yükle"** → yazdırdığın örnek raporun fotoğrafını çek → yapay zekâ adı ve
  tarihleri okur. (Işık iyi olsun, kâğıt düz dursun. İsim profildekiyle aynı olmalı.)

**Jüri kendi sorusunu sorarsa (kopyala-yapıştır):**
| Ne gösterir | Metin |
|---|---|
| Basit soru + madde | `Bütünlemeye kimler girebilir?` |
| Süre kaçırma, dürüst "şart yok" | `Bu dönem kaydımı dondurmak istiyorum, ekonomik sebeplerle.` (son tarih 23 Ekim geçti) |
| Not itirazı, iki tur | `Final notuma itiraz etmek istiyorum` → `Veri Yapıları vizesi, 3. sorunun puanı toplanmamış` |
| Kapsam dışı soruda dürüstlük | `Yemekhane bugün saat kaçta açılıyor?` |
| İngilizce | hazır İngilizce düğme ya da `How can I appeal my grade?` |
| Arapça (uluslararası öğrenci) | `كنت مريضا وفاتني الامتحان النصفي يوم 25 نوفمبر، ماذا أفعل؟` |

## 3. Öğrenci İşleri ekranı

Liste açılınca 3 örnek + az önce gönderilen başvuru var:
| Başvuru | Ne göstermek için |
|---|---|
| **Senin başvurun** (Mazeret, Yüksek, ✅ Belge doğrulandı) | Ana akış: 📎 belge ön incelemesi → 🤖 Yanıt taslağı → **Onayla** |
| Ece Arslan — Kayıt dondurma | "✗ Şartlar sağlanmıyor", AI **Ret** öneriyor. 🤖 Yanıt taslağı (ret için yazılır) → **Onayla**'ya bas → "taslak farklı karar için yazıldı" uyarısı: *son söz memurda* |
| Deniz Kaya — Not itirazı | Orta öncelik, rutin onay |
| Mert Demir — Belge talebi | Düşük öncelik: sıralamanın yapay zekâ önceliğine göre olduğunu göster |

Ardından **📊 İstatistik ve içgörü → İçgörü üret**: kazanılan süre, yapay zekâ–memur karar uyumu, öneriler.

## 4. Rektörlük ekranı

"Örnek evrak seç…" listesinde 5 evrak var:
| Evrak | Beklenen | Gösterdiği |
|---|---|---|
| Fakülteden laboratuvar arızası | Yapı İşleri, **Yüksek** | Aciliyet tespiti (final sınavı) |
| Bakanlıktan burs bilgisi talebi | SKS, son tarih **10.12.2026**, "arz ederim" | Son tarihi metinden çıkarma, üst makama doğru hitap |
| Erasmus değişim öğrencisi kabulü | Uluslararası İlişkiler, son tarih 15.12.2026 | Birim yönlendirme |
| Yemekhane ihalesi itiraz dilekçesi | Hukuk Müşavirliği, son tarih 05.12.2026 | "Yasal yol" riskini yakalama |
| Personel yıllık izin talebi | Personel, Düşük, son tarih yok | İzin tarihlerini son tarih sanmama |

**Kâğıt evrak (yeni):** "📷 Kâğıt evrak mı?" kutusunda
- Güvenli: kutudaki listeden evrakı seç → **Seçili örneği tara (demo)** → yapay zekâ görseli okur, gönderen / konu / tarih / sayı / ekleri çıkarır ve formu doldurur. 5 evrakın her birinin kendi kâğıt görünümü var (antet, sayı, imza, ekler).
- Kâğıdı görmek/yazdırmak için: **Seçili evrakı ayrı sekmede aç ↗** (`demo/ornek-evrak.html?i=0…4`).
- Etkileyici: telefonda **📷 Evrakı fotoğrafla / tara** ile gerçek bir kâğıt yazının fotoğrafını çek (kurgusal içerikli olsun).
Sonra normal akış: **🤖 Yapay zekâ ile işle**.

Akış: evrak seç → **🤖 Yapay zekâ ile işle** → birimi değiştir (taslak da değişir: *memur karar verir*) →
**Onayla ve havale et** → **🗃️ Evrak kaydı**.

**"✍️ Resmî yazı oluştur" için not örneği:**
Muhatap: `Fakülte Dekanlıklarına`
```
- final haftası (4-15 Ocak) merkez kütüphane 24 saat açık olacak
- güvenlik personeli artırılacak
```

## 5. Bir şey ters giderse
- Cevap 15 sn'yi geçerse: "model yoğun" de, bekle; 60 sn'de kendisi hata verir → tekrar gönder.
- Gemini çalışmazsa: ⚙ → anahtarı sil → Kaydet → **demo modu** aynı akışı örnek cevaplarla gösterir.
- İnternet yoksa: yedek videoya geç.
