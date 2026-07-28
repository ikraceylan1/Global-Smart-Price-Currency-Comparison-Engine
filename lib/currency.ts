export async function getExchangeRates() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/EUR", {
      next: { revalidate: 3600 }, // 1 saatte bir günceller
    });
    const data = await res.json();
    
    // Euro bazlı çekip TL ve USD oranlarını hesaplıyoruz
    const eurTry = data.rates.TRY;
    const usdTry = data.rates.TRY / data.rates.USD;

    return {
      EUR_TRY: Number(eurTry.toFixed(2)),
      USD_TRY: Number(usdTry.toFixed(2)),
    };
  } catch (error) {
    console.error("Döviz kuru çekilemedi:", error);
    // Hata durumunda varsayılan kurlar
    return { EUR_TRY: 38.50, USD_TRY: 35.20 };
  }
}