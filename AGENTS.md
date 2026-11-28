# Proje kuralları (iki geliştirici, her biri kendi Claude/Antigravity ajanıyla)

Bu repoda iki kişi (dogukanTufan00 = Doğukan, msgozer = Salih) kendi bilgisayarında kendi ajanıyla çalışır.
Her ajan işe başlamadan önce bu dosyayı ve `docs/DEVAM.md`'yi okur.

## Dosya sahipliği (çakışmayı önleyen asıl kural)
Git'te çakışma (conflict) yalnızca iki kişi **aynı dosyanın aynı satırlarını** değiştirince olur.
Bu yüzden her dosyanın tek sahibi vardır. Ajan, sahibi olmadığı dosyaya dokunmaz; gerekiyorsa
kullanıcısına "bu dosya diğer kişinin, ona şunu söyle" der.

| Sahip | Dosyalar |
|---|---|
| **Salih (tasarım + sunum)** | `js/theme.js` (renkler, yazı tipi), `css/theme.css`, `index.html` (giriş sayfası), `assets/` (logo, görseller), `docs/SUNUM.md` |
| **Doğukan (özellikler)** | `student.html`, `staff.html`, `rectorate.html`, `js/student.js`, `js/staff.js`, `js/rectorate.js`, `js/stats.js` |
| **Ortak (değiştirmeden önce diğerine haber ver)** | `js/common.js`, `js/gemini.js`, `js/store.js`, `data/*`, `AGENTS.md`, `docs/DEVAM.md` |

Tasarım notu: sayfalar Tailwind sınıflarını kullanır (ör. `bg-indigo-600`). `js/theme.js` içinde `indigo`
marka rengine eşlenmiştir; rengi orada değiştirmek tüm sayfaları değiştirir, sayfa dosyalarına dokunmak gerekmez.

## Git akışı (hackathon için sade)
- Herkes `main` üzerinde çalışır, ama yalnızca kendi dosyalarında.
- İşe başlamadan ve her push'tan önce: `git pull --rebase`
- Küçük ve sık commit: `git add <kendi dosyaların>` → `git commit -m "..."` → `git pull --rebase` → `git push`
- `git add .` yerine kendi dosyalarını ekle; yanlışlıkla diğerinin dosyasını göndermeyi önler.

## Kod kuralları
- Yeni yapay zekâ özelliği: `Gemini.generateJson({ system, messages, mock })` kullan; `mock` zorunlu
  (anahtar yokken ve internet giderse demo çalışsın).
- Yapay zekâ ya da kullanıcı metnini HTML'e koymadan önce `esc()` ile kaçır.
- Kod, isimler, commit mesajları İngilizce; arayüz metinleri Türkçe.
- Commit'lere AI imzası (`Co-Authored-By`) eklenmez.

## Kredi tasarrufu
- Ajana büyük ve belirsiz iş verme; tek dosya / tek özellik iste.
- Mimari kararlar burada ve `docs/` altında yazılı; ajanlar bunları yeniden tartışmaz.
