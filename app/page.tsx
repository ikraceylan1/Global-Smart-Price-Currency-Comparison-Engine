"use client";

import { useState, useEffect } from "react";
import { Search, Sparkles, RefreshCw, ShoppingBag, ExternalLink, Heart, Percent, ChevronLeft, ChevronRight, Trash2, Flame } from "lucide-react";

export default function Home() {
  const [rates, setRates] = useState({ EUR_TRY: 38.5, USD_TRY: 35.2, isExample: true });
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("Bebek puseti");
  const [products, setProducts] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("ASC");

  const [currentPage, setCurrentPage] = useState(1);
  const [taxRate, setTaxRate] = useState(0);
  const [favorites, setFavorites] = useState<any[]>([]);

  useEffect(() => {
    const savedFavs = localStorage.getItem("baby_app_favorites");
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    async function fetchRates() {
      try {
        const res = await fetch("https://open.er-api.com/v6/latest/EUR");
        if (!res.ok) throw new Error("Kur servisi yanıt vermedi");
        const data = await res.json();
        const eur = data.rates.TRY;
        const usd = data.rates.TRY / data.rates.USD;
        if (![eur, usd].every(value => Number.isFinite(value) && value >= 0.005)) {
          throw new Error("Geçersiz kur");
        }
        setRates({
          isExample: false,
          EUR_TRY: Number(eur.toFixed(2)),
          USD_TRY: Number(usd.toFixed(2)),
        });
      } catch (err) {
        console.error("Kur çekilemedi", err);
      } finally {
        setLoading(false);
      }
    }
    fetchRates();
    handleSearch("Bebek puseti", 1);
  }, []);

  const toggleFavorite = (product: any) => {
    let updatedFavs;
    if (favorites.some((f) => f.id === product.id)) {
      updatedFavs = favorites.filter((f) => f.id !== product.id);
    } else {
      updatedFavs = [...favorites, product];
    }
    setFavorites(updatedFavs);
    localStorage.setItem("baby_app_favorites", JSON.stringify(updatedFavs));
  };

  const clearAllFavorites = () => {
    setFavorites([]);
    localStorage.removeItem("baby_app_favorites");
  };

  const handleSearch = async (termToSearch?: string, pageNum: number = 1) => {
    const query = termToSearch || searchTerm;
    if (!query) return;

    setSearchLoading(true);
    setCurrentPage(pageNum);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&page=${pageNum}`);
      const data = await res.json();
      if (data.success) {
        setProducts(data.products);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (error) {
      console.error("Arama yapılırken hata oluştu:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  const convertToTRY = (price: number, currency: string, country: string) => {
    let baseTRY = price;
    if (currency === "EUR") baseTRY = price * rates.EUR_TRY;
    if (currency === "USD") baseTRY = price * rates.USD_TRY;

    if (country !== "TR" && taxRate > 0) {
      baseTRY = baseTRY * (1 + taxRate / 100);
    }

    return baseTRY;
  };

  const getDiscountPercent = (rawPrice: number, originalPrice: number | null) => {
    if (!originalPrice || originalPrice <= rawPrice) return 0;
    const discount = ((originalPrice - rawPrice) / originalPrice) * 100;
    return Math.round(discount);
  };

  const processedProducts = products
    .map((p) => {
      const discountPercent = getDiscountPercent(p.rawPrice, p.originalPrice);
      const titleHasDiscount = /indirim|fırsat|sale|outlet|discount|off/i.test(p.title);
      return {
        ...p,
        tryPrice: convertToTRY(p.rawPrice, p.currency, p.country),
        tryOriginalPrice: p.originalPrice ? convertToTRY(p.originalPrice, p.currency, p.country) : null,
        discountPercent,
        isDeal: discountPercent > 0 || titleHasDiscount,
      };
    })
    .filter((p) => {
      if (filter === "TR") return p.country === "TR";
      if (filter === "FOREIGN") return p.country !== "TR";
      if (filter === "DISCOUNTED") return p.isDeal;
      return true;
    })
    .sort((a, b) => {
      return sortOrder === "ASC" ? a.tryPrice - b.tryPrice : b.tryPrice - a.tryPrice;
    });

  const cheapestProduct = processedProducts.length > 0 ? processedProducts[0] : null;

  return (
    <main className="min-h-screen bg-stone-50 text-stone-800 p-4 md:p-8 pb-24">
      {/* Header */}
      <header className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-stone-900">Global Akıllı Fiyat Karşılaştırma</h1>
            <p className="text-xs text-stone-500">Google Shopping ile ülkeler arası fiyat karşılaştırması</p>
            {rates.isExample && (
              <p role="status" className="text-sm text-amber-800">
                {loading ? "Kurlar yükleniyor. TL karşılıkları geçici." : "Kurlar alınamadı. TL karşılıkları örnek kurlarla hesaplandı."}
              </p>
            )}
          </div>
        </div>

        {/* Live Rates Badge */}
        <div className="flex items-center gap-3 bg-stone-100 px-4 py-2 rounded-xl text-xs font-semibold text-stone-700">
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
          ) : (
            <>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                EUR/TRY: <strong className="text-teal-700">{rates.EUR_TRY} ₺</strong>
              </span>
              <span className="text-stone-300">|</span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                USD/TRY: <strong className="text-teal-700">{rates.USD_TRY} ₺</strong>
              </span>
            </>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch(searchTerm, 1)}
              placeholder="Aramak istediğiniz ürünü yazın (Örn: Bebek puseti, iPhone 15, Ayakkabı)..."
              className="w-full pl-12 pr-4 py-3.5 bg-white rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 text-sm shadow-sm"
            />
          </div>
          <button
            onClick={() => handleSearch(searchTerm, 1)}
            disabled={searchLoading}
            className="px-6 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-2xl flex items-center gap-2 text-sm shadow-sm transition-all disabled:opacity-50"
          >
            {searchLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Akıllı Ara
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500 font-medium">Sırala:</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="bg-stone-50 border border-stone-200 text-xs rounded-xl p-2 font-medium focus:outline-none"
              >
                <option value="ASC">En Ucuzdan En Pahalıya</option>
                <option value="DESC">En Pahalıdan En Ucuzdan</option>
              </select>
            </div>

            <div className="flex items-center gap-2 border-l border-stone-200 pl-4">
              <Percent className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-xs text-stone-500 font-medium">Yurt Dışı Ekstra Vergi:</span>
              <select
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl p-2 font-semibold focus:outline-none"
              >
                <option value={0}>%0 (Yolcu Yanı / Vergisiz)</option>
                <option value={20}>%20 (Standart Vergi)</option>
                <option value={30}>%30 (Kargo & Gümrük Dahil)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => setFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filter === "ALL" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
              }`}
            >
              Hepsini Göster
            </button>
            <button
              onClick={() => setFilter("TR")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filter === "TR" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
              }`}
            >
              🇹🇷 Sadece TR
            </button>
            <button
              onClick={() => setFilter("FOREIGN")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filter === "FOREIGN" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
              }`}
            >
              🌍 Sadece Yurt Dışı
            </button>
            <button
              onClick={() => setFilter("DISCOUNTED")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                filter === "DISCOUNTED" ? "bg-rose-500 text-white shadow-xs font-bold" : "text-rose-600 hover:bg-rose-50"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Fırsat / İndirimler
            </button>
          </div>
        </div>

        {/* Smart Savings Banner */}
        {cheapestProduct && !searchLoading && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center gap-3 text-emerald-900 text-xs md:text-sm">
            <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <strong>En Fırsat Seçenek:</strong> "{searchTerm}" için en uygun fiyat{" "}
              <span className="font-bold underline">{cheapestProduct.countryName} ({cheapestProduct.store})</span>{" "}
              mağazasında <span className="font-bold text-emerald-700">{cheapestProduct.tryPrice.toLocaleString("tr-TR")} ₺</span> olarak bulundu!
            </div>
          </div>
        )}

        {/* Loading State */}
        {searchLoading && (
          <div className="text-center py-12 text-stone-500 text-sm flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-teal-600" />
            Google Alışveriş verileri taranıyor...
          </div>
        )}

        {/* Product Cards Grid */}
        {!searchLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {processedProducts.map((product, index) => {
              const isFav = favorites.some((f) => f.id === product.id);
              return (
                <div
                  key={product.id}
                  className={`bg-white rounded-2xl p-4 border transition-all relative flex flex-col justify-between ${
                    index === 0 && sortOrder === "ASC"
                      ? "border-emerald-500 ring-2 ring-emerald-500/10 shadow-md"
                      : "border-stone-100 shadow-sm"
                  }`}
                >
                  {index === 0 && sortOrder === "ASC" && (
                    <span className="absolute -top-3 left-4 bg-emerald-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-xs z-10">
                      🏆 EN UCUZ SEÇENEK
                    </span>
                  )}

                  <button
                    onClick={() => toggleFavorite(product)}
                    className={`absolute top-3 left-3 p-2 rounded-full backdrop-blur-md transition-all z-10 ${
                      isFav ? "bg-rose-500 text-white shadow-sm" : "bg-white/80 text-stone-400 hover:text-rose-500"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
                  </button>

                  <div>
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-stone-100 mb-3 flex items-center justify-center">
                      <img
                        src={`/api/image-proxy?url=${encodeURIComponent(product.image)}`}
                        alt={product.title}
                        className="w-full h-full object-contain p-2"
                      />

                      {product.discountPercent > 0 ? (
                        <span className="absolute bottom-2 left-2 bg-rose-600 text-white text-[10px] font-extrabold px-2 py-1 rounded-md shadow-sm flex items-center gap-0.5 z-10">
                          <Flame className="w-3 h-3 fill-white" />
                          %{product.discountPercent} İNDİRİM
                        </span>
                      ) : product.isDeal ? (
                        <span className="absolute bottom-2 left-2 bg-amber-600 text-white text-[10px] font-extrabold px-2 py-1 rounded-md shadow-sm flex items-center gap-0.5 z-10">
                          <Flame className="w-3 h-3 fill-white" />
                          FIRSAT ÜRÜNÜ
                        </span>
                      ) : null}

                      {/* Mağaza ve Ülke Bayrağı Etiketi */}
                      <span className="absolute top-2 right-2 bg-stone-900/80 backdrop-blur-md text-white text-[10px] px-2.5 py-1 rounded-md font-medium z-10">
                        {product.country === "TR" && "🇹🇷 "}
                        {product.country === "DE" && "🇩🇪 "}
                        {product.country === "US" && "🇺🇸 "}
                        {product.country === "IT" && "🇮🇹 "}
                        {product.country === "FR" && "🇫🇷 "}
                        {product.store}
                      </span>
                    </div>

                    <h3 className="font-semibold text-sm text-stone-900 line-clamp-2 mb-2">{product.title}</h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100 flex items-end justify-between">
                    <div>
                      {product.tryOriginalPrice && product.discountPercent > 0 && (
                        <span className="block text-xs text-rose-500 font-semibold line-through">
                          {product.tryOriginalPrice.toLocaleString("tr-TR", { maximumFractionDigits: 0 })} ₺
                        </span>
                      )}

                      {product.currency !== "TRY" && !product.tryOriginalPrice && (
                        <span className="block text-[11px] text-stone-400 font-medium">
                          Orijinal: {product.rawPrice} {product.currency}
                        </span>
                      )}

                      <span className="text-lg font-bold text-teal-700">
                        {product.tryPrice.toLocaleString("tr-TR", { maximumFractionDigits: 0 })} ₺
                      </span>
                    </div>

                    <a
                      href={product.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-semibold rounded-xl transition-all flex items-center gap-1"
                    >
                      Mağazaya Git
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!searchLoading && processedProducts.length > 0 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              onClick={() => handleSearch(searchTerm, Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 bg-white border border-stone-200 rounded-xl disabled:opacity-30 text-stone-600 hover:bg-stone-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {[1, 2, 3, 4, 5].map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => handleSearch(searchTerm, pageNum)}
                className={`w-10 h-10 rounded-xl font-bold text-xs transition-all ${
                  currentPage === pageNum
                    ? "bg-teal-600 text-white shadow-sm"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              onClick={() => handleSearch(searchTerm, currentPage + 1)}
              className="p-2 bg-white border border-stone-200 rounded-xl text-stone-600 hover:bg-stone-50"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Favoriler / Alışveriş Listem */}
        {favorites.length > 0 && (
          <div className="mt-12 bg-white p-6 rounded-2xl border border-rose-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                <h2 className="font-bold text-stone-900">Beğenilen Ürünler</h2>
                <span className="bg-rose-100 text-rose-700 text-xs px-2 py-0.5 rounded-full font-bold">
                  {favorites.length}
                </span>
              </div>
              <button
                onClick={clearAllFavorites}
                className="text-xs text-stone-400 hover:text-rose-600 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Temizle
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {favorites.map((fav) => (
                <div key={fav.id} className="bg-stone-50 p-3 rounded-xl border border-stone-200/60 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded font-medium">
                      {fav.store}
                    </span>
                    <h4 className="text-xs font-semibold text-stone-800 line-clamp-1 mt-1">{fav.title}</h4>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-200/40">
                    <span className="text-xs font-bold text-teal-700">
                      {fav.tryPrice ? fav.tryPrice.toLocaleString("tr-TR", { maximumFractionDigits: 0 }) : fav.rawPrice} ₺
                    </span>
                    <a
                      href={fav.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] bg-teal-600 text-white px-2 py-1 rounded-lg font-medium"
                    >
                      Git
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}