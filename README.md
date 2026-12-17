# Ülkeler arası fiyat karşılaştırması

Aynı ürünü farklı ülkelerde ararken her fiyatı tek tek TL’ye çevirmek yerine sonuçları tek ekranda karşılaştırmak istedim. Uygulama Türkiye, Almanya, ABD, İtalya ve Fransa için Google Shopping sonuçlarını SerpApi üzerinden getiriyor.

## Yerel kurulum

Node.js 22, npm ve bir SerpApi anahtarı gerekiyor. Depoyu indirdikten sonra proje klasöründe PowerShell açın.

```powershell
npm install
Copy-Item .env.example .env.local
```

`.env.local` içindeki `SERPAPI_KEY=` satırına kendi anahtarınızı yazın. Dosya zaten varsa kopyalama adımını atlayın. Ardından `npm run dev` komutuyla [uygulamayı açın](http://localhost:3000).

Arama birden fazla ülkeye istek gönderdiği için SerpApi kotasından birden fazla sorgu kullanabilir.

## Fiyatı nasıl okuyorum?

[Arama servisi](app/api/search/route.ts) ürünleri getiriyor. [Next.js sayfası](app/page.tsx) EUR ve USD fiyatlarını TL’ye çeviriyor. Kur kaynağı [ExchangeRate-API](https://open.er-api.com/v6/latest/EUR). Kur alınamadığında ekranda uyarı çıkıyor ve hesaplama örnek değerlerle devam ediyor.

Aynı arama farklı model ve paketleri döndürebilir. Karşılaştırmadan önce ürünün model numarasını kontrol edin. Seçili ek yüzde yalnızca bir tahmin sağlar. Satıcının son ödeme tutarı farklı olabilir.
