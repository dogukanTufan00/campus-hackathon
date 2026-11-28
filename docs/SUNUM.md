# KampüsAsist — Sunum (3 dk) ve demo senaryosu

Süre planı: konuşma ~1:40 + canlı demo ~1:20. Metin sıkı; provada uzarsa önce demodaki rektörlük adımını, sonra problem bölümündeki rektörlük cümlesini kes. Süre dolunca sunum kesilir; demo uzarsa 3. adımı atla.

## Hazırlık (sunumdan önce)
- **Demo kiti: `docs/DEMO_KITI.md`** (profil bilgileri, yazdırılabilir örnek rapor, jüri kendi örneğini isterse kopyala-yapıştır metinler, yedek video akışı).
- `python -m http.server 8765` açık, tarayıcıda http://localhost:8765 açık.
- Logo: `assets/logo.svg` (açık zemin), `assets/logo-white.svg` (koyu zemin), `assets/logo-mark.svg` (yalnız ikon).
- Sağ üstte **Gemini bağlı** yazıyor (değilse ⚙ → anahtar). Anahtar yoksa demo modu da aynı akışı örnek cevaplarla gösterir.
- **Öğrenci profilini MUTLAKA doldur** (Ad, No, Bölüm), sonra Kaydet. Profil boşsa "Örnek rapor kullan" ve "Başvuruyu gönder" çalışmaz: köşede küçük bir uyarı çıkar ve profil kutusu sayfanın en üstünde açılır, jüri düğmeyi bozuk sanar. Bölümü dilekçeden ÖNCE doldur; sonra doldurulursa dilekçe başlığındaki bölüm eski kalır.
- **Tarayıcı: Chrome ya da Edge.** Brave ve Opera'da ses tanıma "network" hatası veriyor.
- **İnternet şart:** Tailwind ve yazı tipleri internetten yükleniyor; bağlantı yoksa site stilsiz açılır → doğrudan yedek videoya geç.
- Personel panelini bir kez aç: örnek başvurular kendiliğinden yüklenir. Liste boşsa **Örnek başvuruları yükle**'ye bas.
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

**3. Yapay zekâ nasıl kullanıldı (2:20–2:45)** — üç başlık, ürünün kalbinde Google Gemini
1. **Araç kullanımı ve arama:** Model yönetmeliği ezberlemiyor; ilgili maddeyi arayıp getiriyor, son tarihi iş günü hesaplayan koda hesaplatıyor. Hesap kodda, dil modelde. Bunu ölçerek iyileştirdik: ilk hâliyle bir cevap 75 saniyeydi, aramayı yerele alınca 32 saniyeye, hafif modele geçince yaklaşık 3 saniyeye indi.
2. **Görsel okuma:** Öğrencinin yüklediği rapor fotoğrafını okuyor, tarihleri ve adı başvuruyla karşılaştırıyor; memur belgeyi ön incelenmiş görüyor.
3. **Çok dillilik ve ses:** Uluslararası öğrenci kendi dilinde soruyor, cevabı kendi dilinde alıyor; dilekçe resmî dil Türkçe çıkıyor, altında çevirisiyle. Görme engelli öğrenci konuşarak sorup cevabı dinleyebiliyor.

**4. Değer (2:45–3:00)**
Öğrenci gişeye gitmeden doğru dilekçeyi ilk seferde veriyor. Memur okumaya değil karar vermeye zaman ayırıyor. Ve en önemlisi: yapay zekâ hiçbir zaman karar vermiyor, her başvuru bir insanın onayından geçiyor. Aynı "oku, sınıflandır, kontrol et, taslak yaz" deseni her birime uygulanabiliyor. Sıradaki adımımız gerçek öğrenci bilgi sistemiyle entegrasyon. Teşekkürler.

## Demo senaryosu (~1:20)

1. **Öğrenci (40 sn)** — `Öğrenci` sekmesi.
   - Hazır örneğe tıkla: **"24-26 Kasım raporluydum, 25 Kasım'daki Veri Yapıları vizesine giremedim. Dilekçemi hazırlar mısın?"** (ders ve tarihler içinde olduğu için dilekçe tek turda gelir).
   - Göster: cevabın altındaki gri satırlar = yapay zekânın kullandığı araçlar (🔎 yönetmelikte arandı → Madde 20, 🧮 +5 iş günü = son tarih). "Tarihi model değil kod hesapladı" de.
   - (Opsiyonel, 5 sn) 🔊'yi aç: cevap sesli okunur. 🎤 ile soru sormak da mümkün; salon gürültülüyse canlıda deneme, sadece söyle: "görme engelli öğrenci için sesli de çalışıyor".
   - Model yine de bir şey sorarsa tam cümleyle cevap ver (ör. *"Raporum 24–26 Kasım, ders Veri Yapıları."*; İngilizcede *"My report was from 24 to 26 November."*).
   - Cevap gelirken başka bir şeye basma (🎤 ya da başka hazır soru): iki istek aynı anda gider.
   - **Dilekçe** kartı oluşunca **Örnek rapor kullan (demo)** ile raporu ekle → yapay zekâ ad ve tarihleri okuyup başvuruyla karşılaştırır (gerçek rapor yükleme, örnek belgeyi kullan). **Sonuç ekrana gelmeden "Başvuruyu gönder"e basma**; yoksa belge eklenmemiş sayılır. Sonra "gönderiyorum" de ve gönder.
   - Dilekçe kartı açılınca sayfa kartın başına kayar; gri araç satırlarını göstermek için biraz yukarı kaydır.
   - (Süre kalırsa, 10 sn) Hazır İngilizce örneğe tıkla: "I had a medical report from 24 to 26 November and missed my Data Structures midterm…" → cevap İngilizce, dilekçe Türkçe + İngilizce çeviri.
2. **Öğrenci İşleri (30 sn)** — `Öğrenci İşleri` sekmesi.
   - Az önce gönderilen başvuru listede: **özet, öncelik, önerilen karar** ve **📎 belgenin yapay zekâ ön incelemesi**.
   - **🤖 Yanıt taslağı yaz** → taslak gelir → **Onayla**. "Kararı veren memur" cümlesini burada söyle.
   - Zaman varsa **📊 İstatistik ve içgörü** → **İçgörü üret** (en sık başvuru türleri).
3. **Rektörlük (10 sn, süre kalırsa)** — `Rektörlük` sekmesi.
   - Sağ üstteki **Örnek evrak seç…** listesinden **"Fakülteden laboratuvar arızası"** (konu: bilgisayar laboratuvarı klima ve elektrik arızası) → **🤖 Yapay zekâ ile işle** → birim, aciliyet ve cevap yazısı taslağı.

Bir şey takılırsa: "Canlı ortamda model yoğun, kaydı gösteriyorum" deyip videoya geç; konuşmayı kesme.

## Jüri soruları ve kısa cevaplar
- **Ölçeklenebilirlik?** Statik arayüz + API çağrısı; yük modelde. Gerçek kullanımda arka uç ve kuyruk eklenir, desen her birime aynı uygulanır.
- **Veri gizliliği?** Demoda gerçek kişi verisi yok, tüm veriler örnek. Gerçekte öğrenci numarası gibi kişisel veriler maskelenerek gönderilir ya da kurum içi/yerel model kullanılır (KVKK).
- **Maliyet?** Bir başvuru birkaç kuruşluk tek-iki model çağrısı; memurun harcadığı dakikalara göre çok ucuz. Flash sınıfı model yeterli.
- **Yanlış cevap / halüsinasyon?** Model yönetmeliği araçla arıyor; araç sonucunda olmayan maddeyi yazmaması kuralı var, tarih hesabını kod yapıyor ve kullandığı araçlar ekranda görünüyor. Kararı her zaman insan veriyor.
- **Ölçümler nasıl yapıldı / ne kadar güvenilir?** Aynı soruyu her sürümde çalıştırıp istek sayısını ve süreyi ölçtük (75 sn → 32 sn → ~3 sn). Ücretsiz katmanda süre, Google'ın o anki yoğunluğuna göre değişebilir.
- **Belge sahte olursa?** Yapay zekâ sahteciliği tespit etmez; yalnız belgedeki ad ve tarihlerin başvuruyla tutarlı olup olmadığını gösterir. Belgenin geçerliliğine memur karar verir. Gerçekte e-Nabız gibi kaynaklardan doğrulama eklenebilir.
- **Çeviri yanlış olursa?** Resmî işlem Türkçe dilekçe üzerinden yürür; çeviri yalnız öğrencinin ne imzaladığını anlaması için.
- **"Yerel arama" ne?** Yönetmelik maddeleri tarayıcıda kelime eşleştirmesiyle puanlanıp en ilgili maddeler modele veriliyor (basit bir RAG). Sonraki adım: anlamsal arama için embedding + vektör veritabanı.
- **Neden araç (function calling)?** Yönetmelik büyüdükçe hepsini prompt'a koymak pahalı ve hatalı; araçla model sadece gereken maddeyi çekiyor. Sonraki adım: aynı araçları MCP sunucusu olarak paketlemek, başka yapay zekâ istemcileri de kullanabilsin.
- **Gerçek kampüse entegrasyon?** Öğrenci bilgi sistemi ve elektronik belge yönetim sistemiyle bağlantı, kurum hesabıyla giriş ve gerçek yönetmelik metinleri. Arayüz ve yapay zekâ akışı hazır.
