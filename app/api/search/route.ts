import { NextResponse } from "next/server";

// Hata veren Google Shopping detay sayfalarını bypass eden akıllı link üretici
function getBulletproofLink(item: any) {
  // 1. Eğer SerpApi doğrudan mağazanın kendi web sitesi linkini verdiyse onu kullan
  if (item.merchant_link && !item.merchant_link.includes("google.com")) {
    return item.merchant_link;
  }
  
  if (item.link && !item.link.includes("google.com")) {
    return item.link;
  }

  // 2. Eğer Google yönlendirme adresi verildiyse ama içinde mağazanın orijinal URL'si saklıysa sök al
  if (item.link && item.link.includes("url?q=")) {
    try {
      const urlParams = new URLSearchParams(item.link.split("?")[1]);
      const targetUrl = urlParams.get("q");
      if (targetUrl && !targetUrl.includes("google.com")) {
        return targetUrl;
      }
    } catch (e) {}
  }

  // 3. Google Alışveriş kapalı oturum linki (Details aren't available hatası veren yer) geldiyse:
  // Hata verdirmek yerine doğrudan o mağazadaki ürün adıyla temiz bir satın alma arama linki oluştur
  const storeName = item.source || "";
  const cleanTitle = item.title || "";
  const searchQuery = encodeURIComponent(`${storeName} ${cleanTitle}`);
  
  return `https://www.google.com/search?q=${searchQuery}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");
  const page = parseInt(searchParams.get("page") || "1", 10);

  if (!query) {
    return NextResponse.json({ error: "Arama terimi girilmedi" }, { status: 400 });
  }

  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "SERPAPI_KEY tanımlanmamış!" }, { status: 500 });
  }

  try {
    const start = (page - 1) * 10;

    const trUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(
      query
    )}&gl=tr&hl=tr&start=${start}&api_key=${apiKey}`;

    const deUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(
      query
    )}&gl=de&hl=de&start=${start}&api_key=${apiKey}`;

    const usUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(
      query
    )}&gl=us&hl=en&start=${start}&api_key=${apiKey}`;

    const [trRes, deRes, usRes] = await Promise.all([
      fetch(trUrl).then((r) => r.json()),
      fetch(deUrl).then((r) => r.json()),
      fetch(usUrl).then((r) => r.json()),
    ]);

    const trProducts = (trRes.shopping_results || []).map((item: any, index: number) => ({
      id: `tr-p${page}-${index}-${item.title?.slice(0, 10)}`,
      title: item.title,
      rawPrice: item.extracted_price || 0,
      originalPrice: item.extracted_original_price || null,
      currency: "TRY",
      country: "TR",
      countryName: "Türkiye",
      store: item.source || "Yerel Mağaza",
      image: item.thumbnail || "",
      link: getBulletproofLink(item),
    }));

    const deProducts = (deRes.shopping_results || []).map((item: any, index: number) => ({
      id: `de-p${page}-${index}-${item.title?.slice(0, 10)}`,
      title: item.title,
      rawPrice: item.extracted_price || 0,
      originalPrice: item.extracted_original_price || null,
      currency: "EUR",
      country: "DE",
      countryName: "Almanya",
      store: item.source || "Almanya Mağazası",
      image: item.thumbnail || "",
      link: getBulletproofLink(item),
    }));

    const usProducts = (usRes.shopping_results || []).map((item: any, index: number) => ({
      id: `us-p${page}-${index}-${item.title?.slice(0, 10)}`,
      title: item.title,
      rawPrice: item.extracted_price || 0,
      originalPrice: item.extracted_original_price || null,
      currency: "USD",
      country: "US",
      countryName: "ABD",
      store: item.source || "ABD Mağazası",
      image: item.thumbnail || "",
      link: getBulletproofLink(item),
    }));

    const allProducts = [...trProducts, ...deProducts, ...usProducts].filter(
      (p) => p.rawPrice > 0
    );

    return NextResponse.json({ success: true, products: allProducts, page });
  } catch (error) {
    console.error("Arama hatası:", error);
    return NextResponse.json({ error: "Veriler çekilemedi" }, { status: 500 });
  }
}