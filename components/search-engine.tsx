
"use client"

import { useMemo, useState } from "react"
import {
  Baby,
  Clock,
  Globe2,
  MapPin,
  Search,
  Sparkles,
  ArrowDownWideNarrow,
} from "lucide-react"
import {
  PRODUCTS,
  RATES,
  RECENT_SEARCHES,
  toTRY,
  type Product,
} from "@/lib/products"
import { ProductCard } from "@/components/product-card"
import { SummaryBanner } from "@/components/summary-banner"

type SortKey = "cheapest" | "expensive" | "foreign"
type LocationKey = "all" | "tr" | "foreign"

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "cheapest", label: "En Ucuzdan En Pahalıya" },
  { key: "expensive", label: "En Pahalıdan En Ucuza" },
  { key: "foreign", label: "Yurt Dışı Fırsatları" },
]

const LOCATION_OPTIONS: { key: LocationKey; label: string; icon: typeof MapPin }[] = [
  { key: "all", label: "Hepsini Göster", icon: Globe2 },
  { key: "tr", label: "Sadece Türkiye (TL)", icon: MapPin },
  { key: "foreign", label: "Sadece Yurt Dışı (EUR/USD)", icon: Globe2 },
]

export function SearchEngine() {
  const [input, setInput] = useState("Bebek Puseti")
  const [query, setQuery] = useState("Bebek Puseti")
  const [sort, setSort] = useState<SortKey>("cheapest")
  const [location, setLocation] = useState<LocationKey>("all")

  function runSearch(term: string) {
    const value = term.trim()
    setQuery(value)
    setInput(value)
  }

  const results = useMemo(() => {
    let list: Product[] = PRODUCTS.filter((p) =>
      query
        ? p.title.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase())
        : true,
    )

    if (location === "tr") list = list.filter((p) => p.country === "TR")
    if (location === "foreign") list = list.filter((p) => p.country !== "TR")

    const withTRY = list.map((p) => ({ ...p, finalTRY: toTRY(p.price, p.currency) }))

    if (sort === "cheapest") withTRY.sort((a, b) => a.finalTRY - b.finalTRY)
    if (sort === "expensive") withTRY.sort((a, b) => b.finalTRY - a.finalTRY)
    if (sort === "foreign") {
      withTRY.sort((a, b) => {
        const af = a.country !== "TR" ? 0 : 1
        const bf = b.country !== "TR" ? 0 : 1
        if (af !== bf) return af - bf
        return a.finalTRY - b.finalTRY
      })
    }

    return withTRY
  }, [query, sort, location])

  const insight = useMemo(() => {
    if (results.length < 2) return null
    const sorted = [...results].sort((a, b) => a.finalTRY - b.finalTRY)
    const cheapest = sorted[0]
    const trOption = sorted.find((p) => p.country === "TR")
    const reference = trOption ?? sorted[sorted.length - 1]
    if (!cheapest || reference.id === cheapest.id) return null
    const savings = Math.round(
      ((reference.finalTRY - cheapest.finalTRY) / reference.finalTRY) * 100,
    )
    if (savings <= 0) return null
    return {
      savings,
      store: cheapest.store,
      country: cheapest.countryLabel,
    }
  }, [results])

  const cheapestId = useMemo(() => {
    if (results.length === 0) return null
    return [...results].sort((a, b) => a.finalTRY - b.finalTRY)[0].id
  }, [results])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <Baby className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-pretty font-serif text-lg font-bold leading-tight text-foreground sm:text-xl">
                Bebek Alışverişi Akıllı Fiyat Taraması
              </h1>
              <p className="text-xs text-muted-foreground">
                Türkiye & yurt dışı fiyatları tek ekranda
              </p>
            </div>
          </div>

          {/* Exchange rates */}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <div className="flex gap-2 text-xs font-semibold">
              <span className="rounded-lg bg-secondary px-2.5 py-1.5 text-secondary-foreground">
                {`EUR/TRY: ${RATES.EUR.toFixed(2)}`}
              </span>
              <span className="rounded-lg bg-secondary px-2.5 py-1.5 text-secondary-foreground">
                {`USD/TRY: ${RATES.USD.toFixed(2)}`}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            runSearch(input)
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Aramak istediğiniz ürünü yazın (ör. Bebek Puseti, Ana Kucağı, Zara Bebek Tulumu)..."
              aria-label="Ürün ara"
              className="w-full rounded-2xl border border-border bg-card py-4 pl-12 pr-4 text-sm text-card-foreground shadow-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-sm font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Sparkles className="h-4 w-4" />
            Akıllı Ara
          </button>
        </form>

        {/* Filter / sort bar */}
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-border bg-card/60 p-3 md:flex-row md:items-center md:justify-between">
          <label className="flex items-center gap-2 text-sm">
            <ArrowDownWideNarrow className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">Sırala:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-card-foreground outline-none focus:ring-2 focus:ring-primary/40"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap gap-2">
            {LOCATION_OPTIONS.map((o) => {
              const active = location === o.key
              const Icon = o.icon
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => setLocation(o.key)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {o.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Summary banner */}
        {insight && (
          <div className="mt-6">
            <SummaryBanner
              query={query}
              savingsPercent={insight.savings}
              bestStore={insight.store}
              bestCountry={insight.country}
            />
          </div>
        )}

        {/* Results */}
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-base font-bold text-foreground">
              {query ? `"${query}" için sonuçlar` : "Tüm ürünler"}
            </h2>
            <span className="text-xs font-medium text-muted-foreground">
              {results.length} sonuç bulundu
            </span>
          </div>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} isCheapest={p.id === cheapestId} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
              <p className="text-sm text-muted-foreground">
                Sonuç bulunamadı. Farklı bir ürün aramayı deneyin.
              </p>
            </div>
          )}
        </div>

        {/* Recent searches */}
        <section className="mt-10 rounded-2xl border border-border bg-card/60 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Clock className="h-4 w-4 text-primary" />
            Son Aramalar
          </div>
          <div className="flex flex-wrap gap-2">
            {RECENT_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => runSearch(term)}
                className="rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {term}
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
