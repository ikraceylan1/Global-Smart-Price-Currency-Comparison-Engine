import { ArrowUpRight, BadgeCheck, Store } from "lucide-react"
import { type Product, toTRY, RATES } from "@/lib/products"

function formatTRY(value: number) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value)
}

function formatOriginal(value: number, currency: Product["currency"]) {
  if (currency === "TRY") return null
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
  }).format(value)
}

export function ProductCard({
  product,
  isCheapest,
}: {
  product: Product
  isCheapest?: boolean
}) {
  const finalTRY = toTRY(product.price, product.currency)
  const original = formatOriginal(product.price, product.currency)

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-md ${
        isCheapest ? "border-primary ring-2 ring-primary/30" : "border-border"
      }`}
    >
      {isCheapest && (
        <div className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground shadow-sm">
          <BadgeCheck className="h-3.5 w-3.5" />
          En Ucuz Seçenek
        </div>
      )}

      <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold text-card-foreground shadow-sm backdrop-blur">
        <span aria-hidden>{product.flag}</span>
        {product.countryLabel}
      </div>

      <div className="flex aspect-square items-center justify-center bg-secondary/40 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image || "/placeholder.svg"}
          alt={product.title}
          className="h-full w-full object-contain mix-blend-multiply"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Store className="h-3.5 w-3.5 text-primary" />
          <span className="rounded-md bg-accent px-2 py-0.5 text-accent-foreground">
            {product.store}
          </span>
        </div>

        <h3 className="line-clamp-2 text-pretty text-sm font-semibold leading-snug text-card-foreground">
          {product.title}
        </h3>

        <div className="mt-auto">
          {original && (
            <p className="text-xs text-muted-foreground">
              Ürün fiyatı: <span className="font-medium">{original}</span>
            </p>
          )}
          <p className="font-serif text-2xl font-bold tracking-tight text-primary">
            {formatTRY(finalTRY)}
          </p>
          {original && (
            <p className="text-[11px] text-muted-foreground">
              {`Kur: 1 ${product.currency} = ${RATES[product.currency]} ₺`}
            </p>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:opacity-90"
        >
          İncele / Mağazaya Git
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}
