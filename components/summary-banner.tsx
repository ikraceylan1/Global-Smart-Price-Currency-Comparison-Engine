import { Sparkles, TrendingDown } from "lucide-react"

export function SummaryBanner({
  query,
  savingsPercent,
  bestStore,
  bestCountry,
}: {
  query: string
  savingsPercent: number
  bestStore: string
  bestCountry: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-accent/60 p-4 sm:items-center">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Sparkles className="h-5 w-5" />
      </div>
      <p className="text-sm leading-relaxed text-accent-foreground">
        Aradığınız{" "}
        <span className="font-bold">{`"${query}"`}</span> için en uygun fiyat{" "}
        <span className="inline-flex items-center gap-1 font-bold text-primary">
          <TrendingDown className="h-4 w-4" />%{savingsPercent}
        </span>{" "}
        daha ucuza{" "}
        <span className="font-bold">
          {bestCountry} {bestStore}
        </span>
        {"'da bulundu!"}
      </p>
    </div>
  )
}
