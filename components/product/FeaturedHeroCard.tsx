"use client"

import { SafeImage } from "@/components/ui/SafeImage"
import Link from "next/link"
import { ArrowUpRight, Gem } from "lucide-react"
import { useFeaturedProducts } from "@/hooks/useFeaturedProducts"
import { formatCOP } from "@/lib/currency"

export function FeaturedHeroCard() {
  const { data: products } = useFeaturedProducts()
  const product = products.find((candidate) =>
    candidate.variants.some((variant) => variant.isActive && variant.stock > 0),
  )
  const variant = product?.variants
    .filter((candidate) => candidate.isActive && candidate.stock > 0)
    .sort((left, right) => left.price - right.price)[0]

  return (
    <Link
      href={product ? `/productos/${product.slug}` : "/productos"}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-white/50 bg-white/85 p-4 shadow-lg backdrop-blur-md transition hover:bg-white sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f0e7d9] text-[#8c704c]">
          {product?.images[0] ? (
            <SafeImage src={product.images[0]} alt={product.name} fallbackLabel={product.name} fill unoptimized className="object-cover" />
          ) : (
            <Gem className="h-6 w-6" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9b7b52]">Selección especial</p>
          <p className="mt-1 truncate font-serif text-lg text-[#3d342a] sm:text-xl">
            {product?.name ?? "Piezas para atesorar"}
          </p>
          {variant && <p className="text-sm font-medium text-[#725a3c]">{formatCOP(variant.price)}</p>}
        </div>
      </div>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f0e7d9] text-[#8c704c] transition group-hover:translate-x-1">
        <ArrowUpRight className="h-5 w-5" />
      </span>
    </Link>
  )
}
