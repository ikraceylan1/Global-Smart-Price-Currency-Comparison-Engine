export type Currency = "TRY" | "EUR" | "USD"

export type Product = {
  id: string
  title: string
  image: string
  store: string
  country: "TR" | "DE" | "US"
  countryLabel: string
  flag: string
  price: number
  currency: Currency
  category: string
}

// Live-ish exchange rates (mock)
export const RATES: Record<Currency, number> = {
  TRY: 1,
  EUR: 36.5,
  USD: 33.2,
}

export function toTRY(price: number, currency: Currency): number {
  return Math.round(price * RATES[currency])
}

export const PRODUCTS: Product[] = [
  {
    id: "p1",
    title: "Bebek Puseti - Katlanabilir Travel System",
    image: "/products/puset.png",
    store: "Amazon DE",
    country: "DE",
    countryLabel: "Almanya",
    flag: "🇩🇪",
    price: 129,
    currency: "EUR",
    category: "Bebek Puseti",
  },
  {
    id: "p2",
    title: "Bebek Puseti - Katlanabilir Travel System",
    image: "/products/puset.png",
    store: "Trendyol",
    country: "TR",
    countryLabel: "Türkiye",
    flag: "🇹🇷",
    price: 6499,
    currency: "TRY",
    category: "Bebek Puseti",
  },
  {
    id: "p3",
    title: "Bebek Puseti - Katlanabilir Travel System",
    image: "/products/puset.png",
    store: "Amazon US",
    country: "US",
    countryLabel: "ABD",
    flag: "🇺🇸",
    price: 189,
    currency: "USD",
    category: "Bebek Puseti",
  },
  {
    id: "p4",
    title: "Ana Kucağı - Sallanır Bebek Koltuğu",
    image: "/products/ana-kucagi.png",
    store: "Hepsiburada",
    country: "TR",
    countryLabel: "Türkiye",
    flag: "🇹🇷",
    price: 1899,
    currency: "TRY",
    category: "Ana Kucağı",
  },
  {
    id: "p5",
    title: "Ana Kucağı - Sallanır Bebek Koltuğu",
    image: "/products/ana-kucagi.png",
    store: "Amazon DE",
    country: "DE",
    countryLabel: "Almanya",
    flag: "🇩🇪",
    price: 39,
    currency: "EUR",
    category: "Ana Kucağı",
  },
  {
    id: "p6",
    title: "Zara Bebek Tulumu - Organik Pamuk",
    image: "/products/tulum.png",
    store: "Zara DE",
    country: "DE",
    countryLabel: "Almanya",
    flag: "🇩🇪",
    price: 19,
    currency: "EUR",
    category: "Zara Bebek Tulumu",
  },
  {
    id: "p7",
    title: "Zara Bebek Tulumu - Organik Pamuk",
    image: "/products/tulum.png",
    store: "Zara TR",
    country: "TR",
    countryLabel: "Türkiye",
    flag: "🇹🇷",
    price: 899,
    currency: "TRY",
    category: "Zara Bebek Tulumu",
  },
  {
    id: "p8",
    title: "Buhar Sterilizatör - 6 Biberon Kapasiteli",
    image: "/products/sterilizator.png",
    store: "Amazon US",
    country: "US",
    countryLabel: "ABD",
    flag: "🇺🇸",
    price: 45,
    currency: "USD",
    category: "Sterilizatör",
  },
  {
    id: "p9",
    title: "Buhar Sterilizatör - 6 Biberon Kapasiteli",
    image: "/products/sterilizator.png",
    store: "Trendyol",
    country: "TR",
    countryLabel: "Türkiye",
    flag: "🇹🇷",
    price: 2199,
    currency: "TRY",
    category: "Sterilizatör",
  },
  {
    id: "p10",
    title: "Bebek Telsizi - HD Kameralı Monitör",
    image: "/products/telsiz.png",
    store: "Amazon DE",
    country: "DE",
    countryLabel: "Almanya",
    flag: "🇩🇪",
    price: 79,
    currency: "EUR",
    category: "Bebek Telsizi",
  },
  {
    id: "p11",
    title: "Bebek Telsizi - HD Kameralı Monitör",
    image: "/products/telsiz.png",
    store: "Hepsiburada",
    country: "TR",
    countryLabel: "Türkiye",
    flag: "🇹🇷",
    price: 3499,
    currency: "TRY",
    category: "Bebek Telsizi",
  },
  {
    id: "p12",
    title: "Oyun Parkı - Katlanabilir Bebek Parkı",
    image: "/products/oyun-parki.png",
    store: "Amazon US",
    country: "US",
    countryLabel: "ABD",
    flag: "🇺🇸",
    price: 99,
    currency: "USD",
    category: "Oyun Parkı",
  },
  {
    id: "p13",
    title: "Oyun Parkı - Katlanabilir Bebek Parkı",
    image: "/products/oyun-parki.png",
    store: "Trendyol",
    country: "TR",
    countryLabel: "Türkiye",
    flag: "🇹🇷",
    price: 4299,
    currency: "TRY",
    category: "Oyun Parkı",
  },
]

export const RECENT_SEARCHES = [
  "Oyun Parkı",
  "Sterilizatör",
  "Bebek Telsizi",
  "Ana Kucağı",
  "Zara Bebek Tulumu",
]
