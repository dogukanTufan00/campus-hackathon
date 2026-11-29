# Proje kuralları (iki geliştirici, her biri kendi Claude/Antigravity ajanıyla)

Bu repoda iki kişi (dogukanTufan00 = Doğukan, msgozer = Salih) kendi bilgisayarında kendi ajanıyla çalışır.
Her ajan işe başlamadan önce bu dosyayı ve `docs/STATUS.md`'yi okur.

> **Hackathon bitti (Kasım 2026); yeni iş planlanmıyor.** Aşağıdaki kurallar repoda yine de bir değişiklik
> yapılırsa geçerlidir. Değişiklikten önce diğer kişiye haber ver.

## Dosya sahipliği (çakışmayı önleyen asıl kural)
Git'te çakışma (conflict) yalnızca iki kişi **aynı dosyanın aynı satırlarını** değiştirince olur.
Bu yüzden her dosyanın tek sahibi vardır. Ajan, sahibi olmadığı dosyaya dokunmaz; gerekiyorsa
kullanıcısına "bu dosya diğer kişinin, ona şunu söyle" der.

| Sahip | Dosyalar |
|---|---|
| **Salih (tasarım + sunum)** | `js/theme.js` (renkler, yazı tipi), `css/theme.css`, `index.html` (giriş sayfası), `assets/` (logo, görseller), `docs/SUNUM.md`, `js/voice.js` (sesli asistan, görev: `docs/GOREV_SESLI_ASISTAN.md`) |
| **Doğukan (özellikler)** | `student.html`, `staff.html`, `rectorate.html`, `js/student.js`, `js/staff.js`, `js/rectorate.js`, `js/stats.js`, `js/tools.js`, `js/documents.js` |
| **Ortak (değiştirmeden önce diğerine haber ver)** | `js/common.js`, `js/gemini.js`, `js/store.js`, `data/*`, `AGENTS.md`, `docs/STATUS.md` |

Renk kararı: palet **Pamukkale Üniversitesi kurumsal renklerine** uyumlu olacak. Renk kodlarını PAÜ'nün
resmî kurumsal kimlik sayfasından/kılavuzundan al, tahmin etme. Yalnızca renkler kullanılır: PAÜ logosu
ve "resmî PAÜ sistemi" izlenimi verecek ifade kullanılmaz; uygulama adı KampüsAsist, kurum adı "Örnek
Üniversitesi" kalır (gerçek bir kurumu taklit etmemek için).

Tasarım notu: sayfalar Tailwind sınıflarını kullanır (ör. `bg-indigo-600`). `js/theme.js` içinde `indigo`
marka rengine eşlenmiştir; rengi orada değiştirmek tüm sayfaları değiştirir, sayfa dosyalarına dokunmak gerekmez.

## Git akışı (pull/push'u ajan yapar, `main` asla bozulmaz)
Herkes `main` üzerinde, yalnızca kendi dosyalarında çalışır. Pull ve push'u kullanıcı değil **ajan** yapar,
her seferinde şu sırayla:

1. **İşe başlarken:** `git pull --rebase`
2. **Push'tan önce kontrol:** sitede değişen sayfayı yerelde aç (`python -m http.server 8765`), sayfa açılıyor
   ve tarayıcı konsolunda kırmızı JavaScript hatası yok. Bozuk kod `main`'e gönderilmez.
3. **Yalnızca kendi dosyalarını ekle:** `git add <dosya1> <dosya2>` (`git add .` kullanma), `git status` ile
   listede başkasının dosyası olmadığını doğrula.
4. `git commit -m "<kısa İngilizce mesaj>"`
5. `git pull --rebase` → sonra `git push`

Yasaklar ve durma noktaları:
- `git push --force`, `git reset --hard`, `git checkout -- .`, `git clean` **yasak** (diğerinin işini siler).
- `git pull --rebase` çakışma (conflict) verirse: **dur**, `git rebase --abort` yap ve kullanıcıya hangi
  dosyada çakışma olduğunu söyle. Çakışmayı tahminle çözme.
- Push reddedilirse (`rejected`, `non-fast-forward`): yeniden `git pull --rebase`, sonra push. Zorlama yok.

Geri dönüş noktası: çalıştığı bilinen sürümler `demo-stable-N` etiketiyle işaretlenir. `main` bozulursa
kullanıcıya `git log --oneline` ile hangi commit'in bozduğunu göster; geri almak için `git revert <commit>`
öner (geçmişi silmez). Etiketi yalnızca Doğukan'ın ajanı oluşturur.

## Kod kuralları
- Yeni yapay zekâ özelliği: `Gemini.generateJson({ system, messages, mock })` kullan; `mock` zorunlu
  (anahtar yokken ve internet giderse demo çalışsın).
- Yapay zekâ ya da kullanıcı metnini HTML'e koymadan önce `esc()` ile kaçır.
- Kod, isimler, commit mesajları İngilizce; arayüz metinleri Türkçe.
- Commit'lere AI imzası (`Co-Authored-By`) eklenmez.

## Kredi tasarrufu
- Ajana büyük ve belirsiz iş verme; tek dosya / tek özellik iste.
- Mimari kararlar burada ve `docs/` altında yazılı; ajanlar bunları yeniden tartışmaz.
