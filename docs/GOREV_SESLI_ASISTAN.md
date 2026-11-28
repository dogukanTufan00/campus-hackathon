# Görev: Sesli asistan (sahibi: Salih)

Önce `AGENTS.md`'yi oku ve oradaki Git akışına uy.

## Amaç
Öğrenci ekranında (`student.html`) öğrenci sorusunu **konuşarak** sorabilsin ve asistanın cevabını
**sesli dinleyebilsin**. Erişilebilirlik (görme engelli öğrenciler, telefonda eller meşgulken) için.

## Teknik karar (değiştirme)
- Ek kütüphane yok. Tarayıcının kendi API'leri:
  - Konuşmayı yazıya çevirme: `window.SpeechRecognition || window.webkitSpeechRecognition`, `lang = 'tr-TR'`
  - Yazıyı seslendirme: `window.speechSynthesis` + `SpeechSynthesisUtterance`
- Tarayıcı desteklemiyorsa (ör. Firefox'ta SpeechRecognition yok) mikrofon düğmesini gösterme; sayfa bozulmasın.

## Yalnızca bu dosyaları değiştir
- `js/voice.js` (şu an boş bir yer tutucu)
- İstersen stil için `css/theme.css`

`student.html` ve `js/student.js` Doğukan'ın dosyalarıdır, **dokunma**. Gereken bağlantı noktaları hazır:

## Bağlantı noktaları (student.js tarafında hazır)
| Ne | Nasıl |
|---|---|
| Düğmeleri koyacağın yer | `document.getElementById('voiceSlot')` (mesaj kutusunun solunda, form içinde) |
| Mesaj kutusu | `document.getElementById('chatInput')` |
| Mesajı göndermek | global fonksiyon `send(text)` (async). Ör: `send(tanınanMetin)` |
| Asistan cevap verdiğinde | `document.addEventListener('assistant:reply', (e) => { e.detail.text; e.detail.language })` |

`e.detail.language`: cevabın dil kodu (`'tr'`, `'en'`, `'ar'`...; çok dilli asistan eklendiği için).
Seslendirirken `utterance.lang` değerini buna göre seç (`tr` → `tr-TR`, `en` → `en-US`, `ar` → `ar-SA`).

## İstenen davranış
1. `voiceSlot` içine bir 🎤 düğmesi koy. Düğmeler `<form>` içinde olduğu için `type="button"` olmalı
   (yoksa formu gönderir).
2. 🎤'ye basınca dinlemeye başlasın, düğme kırmızı/yanıp sönen olsun. Konuşma bitince tanınan metni
   `send(metin)` ile gönder.
3. Bir 🔊 aç/kapa düğmesi: açıksa `assistant:reply` gelince cevabı seslendir. Varsayılan: kapalı.
   Durumu `localStorage` içinde `osa.voiceOn` anahtarıyla sakla.
4. Yeni bir cevap gelince önceki seslendirmeyi durdur (`speechSynthesis.cancel()`).
5. Mikrofon izni reddedilirse kısa bir uyarı göster (global `toast(mesaj, 'error')` fonksiyonu hazır).

## Bitti sayılması için
- Chrome'da (bilgisayar ve Android telefon) 🎤 ile sorulan soru gönderiliyor, cevap 🔊 açıkken okunuyor.
- Konsolda kırmızı hata yok; Firefox'ta sayfa bozulmadan açılıyor (düğme gizli).
- Not: Mikrofon yalnızca `https` veya `localhost` üzerinde çalışır (GitHub Pages https olduğu için sorun yok).
