# KampüsAsist

[English](README.md) | **Türkçe**

**Bürokrasiyi yapay zekâ halletsin, kararları insanlar versin.**

Üniversitelerin öğrenci işleri ve rektörlük birimleri için bir kampüs hackathon'unda geliştirilmiş yapay zekâ asistanı.

**Canlı demo:** https://dogukantufan00.github.io/campus-hackathon/ (demo modunda anahtar olmadan çalışır)

| Modül | Kimin için | Yapay zekâ ne yapar |
|---|---|---|
| Öğrenci Asistanı | Öğrenciler | Soruları yönetmelik maddesini göstererek yanıtlar; dilekçe türünü belirler, süreleri ve koşulları kontrol eder, eksik bilgiyi sorar, resmî dilekçeyi yazar |
| Öğrenci İşleri Paneli | Memurlar, danışmanlar | Başvuruları yapay zekâ önceliğine göre sıralanmış bir gelen kutusunda; özet, uygunluk kontrolü ve önerilen kararla gösterir; öğrenciye gidecek yanıtın taslağını hazırlar |
| Rektörlük Evrakı | Rektörlük memurları | Gelen resmî yazıları özetler; yönlendirilecek birimi, aciliyeti ve son tarihi önerir; resmî cevap yazısının taslağını hazırlar; notları resmî yazıya dönüştürür |

Yapay zekâ asla karar vermez: her başvuru ve evrak bir insan tarafından onaylanır (human-in-the-loop).

## Yapay zekâ nasıl kullanılıyor
- **Araç kullanımı (function calling) + bilgi getirme (retrieval):** Yönetmelik yerelde aranır ve Gemini'ye yalnızca ilgili maddeler gönderilir. Model JavaScript araçlarımızı (`js/tools.js`) çağırır, ör. `add_business_days`; böylece süreler tahminle değil kodla hesaplanır. Araç çağrıları sohbette görünür.
- **Görüntü işleme (vision):** Sağlık raporu fotoğrafını okur ve ad/tarihleri dilekçeyle karşılaştırır. Rektörlükte fotoğrafı çekilmiş kâğıt bir evrakı okuyup formu doldurur (gönderen, konu, tarih, sayı, ekler).
- **Çok dilli + sesli:** Öğrenciye kendi dilinde yanıt verir (dilekçe resmî Türkçe kalır, yanında çevirisi verilir); sesli giriş ve sesli yanıt.
- **İçgörüler:** Öğrenci işleri birimi için istatistikler ve yapay zekâ önerileri.
- **Ölçülmüş iyileştirme:** Bir yanıtın süresi ~75 sn'den (5 istek) ~3 sn'ye indi (yerel bilgi getirme + daha az adım + hafif model).

Demo materyalleri: `docs/DEMO_KITI.md`, sunum: `docs/SUNUM.md`, örnek belgeler: `demo/`.

## Çalıştırma
Derleme adımı yok. Klasörü bir sunucuyla yayınla ve aç:

```
python -m http.server 8765
```

Ardından http://localhost:8765 adresini aç. Ücretsiz bir [Gemini API anahtarı](https://aistudio.google.com/apikey) girmek için **Demo modu ⚙** düğmesine tıkla.
Anahtar olmadan uygulama, örnek yanıtlarla demo modunda çalışır.

## Teknolojiler
Düz HTML + JavaScript, Tailwind CSS (CDN), Google Gemini API, tarayıcı localStorage.
`data/` klasöründeki yönetmelik ve akademik takvim **örnek metinlerdir**, gerçek bir üniversiteye ait değildir.

Ekip: [@dogukanTufan00](https://github.com/dogukanTufan00), [@msgozer](https://github.com/msgozer)

## Yapay zekâ desteği
Bu proje yapay zekâ kodlama asistanlarının (Claude Code, Antigravity) yardımıyla geliştirildi.

## Lisans
Telif hakkı © 2026 Doğukan Tufan ve Mehmet Salih Gözer. Tüm hakları saklıdır.

Yazarların yazılı izni olmadan bu kodu kullanma, kopyalama, değiştirme veya dağıtma hakkı verilmez.
