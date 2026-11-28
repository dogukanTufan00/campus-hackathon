# KampüsAsist — Sunum (3 dk) ve demo senaryosu

Süre planı: konuşma ~1:30 + canlı demo ~1:20 + kapanış ~0:10. Süre dolunca sunum kesilir; demo uzarsa 3. adımı atla.

## Hazırlık (sunumdan önce)
- `python -m http.server 8765` açık, tarayıcıda http://localhost:8765 açık.
- Sağ üstte **Gemini bağlı** yazıyor (değilse ⚙ → anahtar). Anahtar yoksa demo modu da aynı akışı örnek cevaplarla gösterir.
- Personel panelinde **Örnek başvuruları yükle**'ye bir kez bas (liste dolu gelsin).
- Yedek: aynı akışın ekran kaydı (video) masaüstünde. İnternet ya da Gemini giderse videoya geç.
- Sekmeler sırayla hazır: giriş sayfası · öğrenci · öğrenci işleri · rektörlük.

## Konuşma metni (~400 kelime)

**1. Problem (0:00–0:35) — giriş sayfası ekranda**
Üniversitede bir öğrencinin en sık yaşadığı şey ne biliyor musunuz? Bir dilekçe yüzünden gişede sıra beklemek. Hastalandı, vizeye giremedi; mazeret sınavına nasıl başvuracağını, kaç gün süresi olduğunu, hangi belgeyi koyacağını bilmiyor. Dilekçesi ya süre geçtiği için ya da eksik belge yüzünden geri dönüyor.
Öbür tarafta öğrenci işleri memuru aynı soruları günde onlarca kez cevaplıyor, yüzlerce dilekçeyi tek tek okuyup yönlendiriyor. Rektörlükte gelen her resmî yazı okunuyor, birime havale ediliyor, cevabı sıfırdan yazılıyor. Zamanın çoğu karar vermeye değil, tekrarlı bürokrasiye gidiyor.

**2. Çözüm (0:35–1:00)**
KampüsAsist bu yükü üç ekranda yapay zekâya veriyor. Sloganımız: bürokrasiyi yapay zekâ yapsın, kararı insan versin.
Öğrenci derdini kendi cümleleriyle yazıyor; asistan yönetmelik maddesini göstererek cevaplıyor, süreyi kontrol ediyor, eksik bilgiyi soruyor ve resmî dilekçeyi yazıyor. Başvuru, öğrenci işleri paneline özetlenmiş, önceliklendirilmiş ve önerilen kararla düşüyor. Rektörlükte ise gelen evrak özetleniyor, doğru birime yönlendiriliyor ve cevap yazısı hazır geliyor.

**→ Canlı demo (1:00–2:20)** — aşağıdaki senaryo.

**3. Yapay zekâ nasıl kullanıldı (2:20–2:40)**
Ürünün kalbinde Google Gemini var. Her ekranda aynı dört adımı yapıyor: metni okuyor, sınıflandırıyor, kurala ve akademik takvime göre kontrol ediyor, taslak yazıyor. Cevapları yapılandırılmış JSON olarak alıyoruz; yönetmelik metnini modele bağlam olarak veriyoruz, böylece her cevap bir maddeye dayanıyor ve uydurma azalıyor. İnternet giderse sistem örnek cevaplarla çalışmaya devam ediyor.

**4. Değer (2:40–3:00)**
Öğrenci gişeye gitmeden doğru dilekçeyi ilk seferde veriyor. Memur okumaya değil karar vermeye zaman ayırıyor. Ve en önemlisi: yapay zekâ hiçbir zaman karar vermiyor, her başvuru bir insanın onayından geçiyor. Aynı "oku, sınıflandır, kontrol et, taslak yaz" deseni her birime uygulanabiliyor. Sıradaki adımımız gerçek öğrenci bilgi sistemiyle entegrasyon. Teşekkürler.

## Demo senaryosu (~1:20)

1. **Öğrenci (40 sn)** — `Öğrenci` sekmesi.
   - Hazır örneğe tıkla: **"Hastaydım, raporluyken vizeye giremedim. Ne yapmalıyım?"**
   - Göster: cevapta **Madde 20** kaynağı ve **5 iş günü** süresi.
   - Asistan eksik bilgi sorarsa kısa cevap ver; **dilekçe** oluşunca "resmî dilekçe hazır, gönderiyorum" de ve gönder.
2. **Öğrenci İşleri (30 sn)** — `Öğrenci İşleri` sekmesi.
   - Az önce gönderilen başvuru listede: **özet, öncelik, önerilen karar**.
   - **🤖 Yanıt taslağı yaz** → taslak gelir → **Onayla**. "Kararı veren memur" cümlesini burada söyle.
   - Zaman varsa **📊 İstatistik ve içgörü** → **İçgörü üret** (en sık başvuru türleri).
3. **Rektörlük (10 sn, süre kalırsa)** — `Rektörlük` sekmesi.
   - Örnek evrak "Bilgisayar laboratuvarı klima ve elektrik arızası" → **🤖 Yapay zekâ ile işle** → birim, aciliyet ve cevap yazısı taslağı.

Bir şey takılırsa: "Canlı ortamda model yoğun, kaydı gösteriyorum" deyip videoya geç; konuşmayı kesme.

## Jüri soruları ve kısa cevaplar
- **Ölçeklenebilirlik?** Statik arayüz + API çağrısı; yük modelde. Gerçek kullanımda arka uç ve kuyruk eklenir, desen her birime aynı uygulanır.
- **Veri gizliliği?** Demoda gerçek kişi verisi yok, tüm veriler örnek. Gerçekte öğrenci numarası gibi kişisel veriler maskelenerek gönderilir ya da kurum içi/yerel model kullanılır (KVKK).
- **Maliyet?** Bir başvuru birkaç kuruşluk tek-iki model çağrısı; memurun harcadığı dakikalara göre çok ucuz. Flash sınıfı model yeterli.
- **Yanlış cevap / halüsinasyon?** Yönetmelik metni bağlam olarak veriliyor, her cevap madde numarası gösteriyor; kararı her zaman insan veriyor, yapay zekâ yalnızca öneri ve taslak üretiyor.
- **Gerçek kampüse entegrasyon?** Öğrenci bilgi sistemi ve elektronik belge yönetim sistemiyle bağlantı, kurum hesabıyla giriş ve gerçek yönetmelik metinleri. Arayüz ve yapay zekâ akışı hazır.
