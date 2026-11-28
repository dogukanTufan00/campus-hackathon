# Proje kuralları (Claude Code + Antigravity, iki geliştirici)

Bu repoda iki kişi (dogukanTufan00, msgozer) ve iki yapay zekâ ajanı (Claude Code, Antigravity) birlikte çalışır.
Her ajan işe başlamadan önce bu dosyayı ve `docs/DEVAM.md`'yi okur.

## Çakışmayı önleme
- Herkes kendi dalında çalışır: `feat/<kısa-ad>` (ör. `feat/backend-auth`). `main`'e doğrudan push yok; PR ile birleşir.
- Bir görev başlamadan önce `docs/DEVAM.md` içindeki görev tablosunda sahibini yaz; başkasının görevine dokunma.
- Klasör sahipliği yol haritasında yazar. Ortak dosyaları (ör. API sözleşmesi) değiştiren, bunu PR açıklamasında belirtir.
- Sık ve küçük commit; günde birkaç kez `git pull --rebase origin main`.

## Kredi tasarrufu
- Ajana büyük ve belirsiz iş verme; tek dosya / tek özellik iste.
- Mimari kararlar burada ve `docs/` altında yazılı; ajanlar bunları yeniden tartışmaz.

## Dil
- Kod, isimler, commit mesajları İngilizce. Ekip içi belgeler Türkçe olabilir.
- Commit'lere AI imzası (`Co-Authored-By`) eklenmez.
