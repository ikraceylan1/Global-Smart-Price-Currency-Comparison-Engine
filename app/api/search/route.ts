import { NextResponse } from "next/server";

function getBulletproofLink(item: any) {
  if (item.merchant_link && !item.merchant_link.includes("google.com")) {
    return item.merchant_link;
  }
  if (item.link && !item.link.includes("google.com")) {
    return item.link;
  }
  if (item.link && item.link.includes("url?q=")) {
    try {
      const urlParams = new URLSearchParams(item.link.split("?")[1]);
      const targetUrl = urlParams.get("q");
      if (targetUrl && !targetUrl.includes("google.com")) {
        return targetUrl;
      }
    } catch (e) {}
  }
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

    // Google Shopping İstekleri (TR, DE, US, IT, FR)
    const trUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(query)}&gl=tr&hl=tr&start=${start}&api_key=${apiKey}`;
    const deUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(query)}&gl=de&hl=de&start=${start}&api_key=${apiKey}`;
    const usUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(query)}&gl=us&hl=en&start=${start}&api_key=${apiKey}`;
    const itUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(query)}&gl=it&hl=it&start=${start}&api_key=${apiKey}`;
    const frUrl = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(query)}&gl=fr&hl=fr&start=${start}&api_key=${apiKey}`;

    const [trRes, deRes, usRes, itRes, frRes] = await Promise.all([
      fetch(trUrl).then((r) => r.json()),
      fetch(deUrl).then((r) => r.json()),
      fetch(usUrl).then((r) => r.json()),
      fetch(itUrl).then((r) => r.json()),
      fetch(frUrl).then((r) => r.json()),
    ]);

    const mapItems = (res: any, country: string, countryName: string, currency: string) => {
      return (res.shopping_results || []).map((item: any, index: number) => ({
        id: `${country.toLowerCase()}-p${page}-${index}-${item.title?.slice(0, 10)}`,
        title: item.title,
        rawPrice: item.extracted_price || 0,
        originalPrice: item.extracted_original_price || null,
        currency,
        country,
        countryName,
        store: item.source || `${countryName} Mağazası`,
        image: item.thumbnail || "",
        link: getBulletproofLink(item),
      }));
    };

    const trProducts = mapItems(trRes, "TR", "Türkiye", "TRY");
    const deProducts = mapItems(deRes, "DE", "Almanya", "EUR");
    const usProducts = mapItems(usRes, "US", "ABD", "USD");
    const itProducts = mapItems(itRes, "IT", "İtalya", "EUR");
    const frProducts = mapItems(frRes, "FR", "Fransa", "EUR");

    const allProducts = [...trProducts, ...deProducts, ...usProducts, ...itProducts, ...frProducts].filter(
      (p) => p.rawPrice > 0
    );

    return NextResponse.json({ success: true, products: allProducts, page });
  } catch (error) {
    console.error("Arama hatası:", error);
    return NextResponse.json({ error: "Veriler çekilemedi" }, { status: 500 });
  }
}