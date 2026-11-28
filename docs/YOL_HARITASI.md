# Yol haritası — Akıllı Öğrenci İşleri ve Rektörlük Asistanı

## Problem
Üniversitede öğrenci işleri ve rektörlük memurlarının zamanının büyük kısmı tekrarlı işlere gidiyor:
aynı soruları yanıtlamak, dilekçe okuyup yönlendirmek, süre/evrak kontrolü, gelen evrakı ilgili birime
havale etmek, resmî yazı taslağı hazırlamak. Öğrenci gişede sıra bekliyor, dilekçesi süre ya da eksik
evrak yüzünden reddediliyor; akademisyene dilekçeler dağınık geliyor.

## Çözüm (tek cümle)
Yapay zekâ ön işlemeyi ve taslağı yapar, **kararı insan verir** (human-in-the-loop).

## Modüller
| Modül | Kullanıcı | Yapay zekâ ne yapıyor |
|---|---|---|
| Öğrenci Asistanı (`student.html`) | Öğrenci | Yönetmelikten maddeli cevap; derdini anlatana dilekçe türünü bulur, süre/uygunluk ön kontrolü, eksik bilgi/belge sorar, resmî dilekçeyi yazar |
| Personel Paneli (`staff.html`) | Öğrenci işleri, danışman | Başvuruların özeti, kategorisi, önceliği, önerilen karar; öğrenciye yanıt taslağı |
| Rektörlük Evrak (`rectorate.html`) | Rektörlük / genel evrak memuru | Gelen evrakın özeti, havale edileceği birim, aciliyet, son tarih; resmî cevap yazısı taslağı; not → resmî yazı |

## Mimari
- Kurulum gerektirmeyen statik web: HTML + JavaScript + Tailwind (CDN). Derleme yok; dosyayı tarayıcıda aç ya da GitHub Pages.
- Yapay zekâ: Google Gemini API, tarayıcıdan doğrudan çağrılır (`js/gemini.js`). Anahtar koda yazılmaz,
  Ayarlar penceresinden girilir ve `localStorage`'da durur.
- Anahtar yoksa **demo modu**: hazır örnek yanıtlar döner (internet giderse sunum yine çalışır).
- Veri: `localStorage` (`js/store.js`). Öğrenci ekranından gönderilen başvuru personel panelinde görünür
  (aynı tarayıcıda).
- Bilgi kaynağı: `data/regulations.js` içinde **örnek** yönetmelik ve akademik takvim.

```
index.html          rol seçimi
student.html        js/student.js
staff.html          js/staff.js
rectorate.html      js/rectorate.js
js/common.js        üst menü, ayarlar, yardımcılar
js/gemini.js        Gemini çağrısı + demo modu
js/store.js         localStorage veri katmanı (başvurular, evraklar)
data/regulations.js örnek yönetmelik, takvim, dilekçe türleri, birimler
data/samples.js     örnek rektörlük evrakları
```

## Zaman planı (3 saat)
| Süre | Doğukan + Claude | Mehmet Salih + Antigravity |
|---|---|---|
| 0:00–0:45 | Çekirdek + 3 modülün ilk sürümü (MVP) | Gemini API anahtarı al, sunum iskeleti (problem, çözüm, demo akışı) |
| 0:45–1:15 | Test, hata düzeltme, GitHub Pages | MVP'yi telefonda dene, hataları STATUS.md'ye yaz |
| 1:15–2:30 | Ek özellik: istatistik paneli (en sık başvuru türleri) | Ek özellik: rektörlük modülüne yeni araç (ör. toplantı notu → karar metni), ayrı dosyada |
| 2:30–3:00 | **Özellik dondurma.** Son test, README | Sunum provası |

Ek özellik havuzu (sırayla, zaman kalırsa): istatistik paneli · toplantı notu → yönetim kurulu kararı ·
mezuniyet ön kontrolü (transkript metni → eksik dersler) · muafiyet/intibak ders eşleştirme · sesli soru.

## Jüriye anlatılacak noktalar
- Gerçek sorun: tekrarlı bürokrasi; öğrenci, akademisyen ve memur üçü de kazanıyor.
- Yapay zekâ çözümün merkezinde: sınıflandırma, bilgi çıkarma, kural kontrolü, metin üretimi.
- Güvenlik/etik: karar insanda; yapay zekâ cevaplarında yönetmelik maddesini gösteriyor (uydurmayı azaltır).
- Ölçeklenebilir: aynı "oku → sınıflandır → kontrol et → taslak yaz" deseni her birime uygulanabiliyor.
