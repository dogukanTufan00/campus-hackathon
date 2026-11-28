# DEVAM — güncel durum

Ayrıntılı plan: `docs/YOL_HARITASI.md`

## Durum
- [x] Ortak repo açıldı
- [x] Konu: Yapay zekâ destekli öğrenci işleri + rektörlük evrak asistanı (KampüsAsist)
- [x] MVP: öğrenci asistanı, öğrenci işleri paneli, rektörlük evrak modülü (demo modunda test edildi)
- [ ] Gerçek Gemini anahtarıyla test
- [ ] GitHub Pages yayını telefonda denendi
- [ ] Sunum

## Çalıştırma
- Yerelde: klasörde `python -m http.server 8765` → http://localhost:8765
- Gemini: sağ üstteki "Demo modu ⚙" → API anahtarını gir. Anahtar yoksa örnek yanıtlarla çalışır.

## Görevler
| Görev | Sahibi | Dal | Durum |
|---|---|---|---|
| Çekirdek + 3 modül MVP | Doğukan + Claude | main | bitti |
| Gemini anahtarıyla uçtan uca test | Doğukan | - | bekliyor |
| Sunum (problem, çözüm, demo akışı) | Mehmet Salih | - | bekliyor |
| Ek: istatistik paneli | Doğukan + Claude | feat/stats | bekliyor |
| Ek: toplantı notu → yönetim kurulu kararı (rectorate, yeni sekme) | Mehmet Salih + Antigravity | feat/meeting-minutes | bekliyor |

## Kararlar
- Statik web (HTML + JS + Tailwind CDN), derleme yok; Node kurulu olmadığı için.
- Gemini tarayıcıdan çağrılıyor; anahtar localStorage'da, repoda değil.
- Veri localStorage'da; demo için yeterli. Sunumda "sonraki adım: gerçek backend + e-Devlet/OBS entegrasyonu".
- Karar her zaman insanda; yapay zekâ öneri ve taslak üretir.
- Yeni bir AI özelliği eklerken `Gemini.generateJson({ system, messages, mock })` kullan ve mutlaka `mock` ver (internet giderse demo çalışsın).
