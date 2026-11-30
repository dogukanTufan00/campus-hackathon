# STATUS — güncel durum

> **Hackathon bitti (Kasım 2026). Projeye devam ediliyor (Aralık 2026).** Canlı demo yayında.
> Değişikliklerde `AGENTS.md`'deki dosya sahipliği ve git akışı geçerli.

Ayrıntılı plan (hackathon dönemi): `docs/YOL_HARITASI.md`

## Durum
- [x] Ortak repo açıldı
- [x] Konu: Yapay zekâ destekli öğrenci işleri + rektörlük evrak asistanı (KampüsAsist)
- [x] MVP: öğrenci asistanı, öğrenci işleri paneli, rektörlük evrak modülü (demo modunda test edildi)
- [x] Gerçek Gemini anahtarıyla test
- [x] GitHub Pages yayını: https://dogukantufan00.github.io/campus-hackathon/
- [x] Sunum ve demo (`docs/SUNUM.md`, `docs/DEMO_KITI.md`)
- [x] Hackathon tamamlandı

## Çalıştırma
- Yerelde: klasörde `python -m http.server 8765` → http://localhost:8765
- Gemini: sağ üstteki "Demo modu ⚙" → API anahtarını gir. Anahtar yoksa örnek yanıtlarla çalışır.

## Görevler
Hackathon dönemindeki iş bölümü (hepsi kapandı). Dosya sahipliği `AGENTS.md`'de.

| Görev | Sahibi | Dosyalar | Durum |
|---|---|---|---|
| Çekirdek + 3 modül MVP | Doğukan | - | bitti |
| Gemini anahtarıyla uçtan uca test | Doğukan | - | bitti (öğrenci ekranı çalışıyor) |
| Görsel kimlik: PAÜ renklerine uyumlu palet, yazı tipi, KampüsAsist logosu, giriş sayfası | Salih | `js/theme.js`, `css/theme.css`, `index.html`, `assets/` | bitti |
| Sunum metni ve demo senaryosu | Salih | `docs/SUNUM.md` | bitti |
| **Sesli asistan** (🎤 konuş, 🔊 dinle) | **Salih** | `js/voice.js` — görev: `docs/GOREV_SESLI_ASISTAN.md` | bitti |
| Ek: istatistik paneli + AI içgörü (personel) | Doğukan | `js/stats.js`, `staff.html` | bitti |
| Araç kullanımı (function calling) + lite model | Doğukan | `js/tools.js`, `js/gemini.js` | bitti (~3 sn) |
| Çok dilli asistan (cevap öğrencinin dilinde, dilekçe Türkçe + çeviri) | Doğukan | `js/student.js`, `js/tools.js` | bitti (demo modunda test) |
| Belge fotoğrafı doğrulama (Gemini görseli okur, süreyi kod hesaplar) | Doğukan | `js/documents.js`, `js/student.js`, `js/staff.js` | bitti (demo modunda test) |

## Kararlar
- Statik web (HTML + JS + Tailwind CDN), derleme yok; Node kurulu olmadığı için.
- Gemini tarayıcıdan çağrılıyor; anahtar localStorage'da, repoda değil.
- Veri localStorage'da; demo için yeterli. Sunumda "sonraki adım: gerçek backend + e-Devlet/OBS entegrasyonu".
- Öğrenci asistanı yönetmeliği prompt'a koymuyor; araç kullanıyor (function calling, `js/tools.js`):
  `search_regulation`, `get_article`, `get_academic_calendar`, `add_business_days`, `business_days_between`.
  Tarih hesabını kod yapar. Araçlı çağrı başarısız olursa eski yönteme (tam metin) otomatik döner.
  Jüri önerisiyle yapıldı. Hackathon sonrası fikir (planlanmadı): aynı araçları MCP sunucusu olarak paketlemek.
- Karar her zaman insanda; yapay zekâ öneri ve taslak üretir.
- Lisans (Kasım 2026, ikimizin onayıyla): açık kaynak lisansı yok, README'lerde "Tüm hakları saklıdır".
  Lisans dosyası eklemek ya da lisansı değiştirmek ikimizin de onayını ister.
- Yeni bir AI özelliği eklerken `Gemini.generateJson({ system, messages, mock })` kullan ve mutlaka `mock` ver (internet giderse demo çalışsın).
