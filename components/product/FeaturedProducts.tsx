"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { useFeaturedProducts } from "@/hooks/useFeaturedProducts"
import { ProductCard } from "@/components/product/ProductCard"
import { CatalogSkeleton } from "@/components/product/CatalagSkeleton"

export function FeaturedProducts() {
  const { data: products, isLoading, error } = useFeaturedProducts()

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#a1845d]">Favoritos de FashionHub</p>
          <h2 className="mt-2 font-serif text-3xl text-[#3d342a]">Productos destacados</h2>
        </div>
        <Link href="/productos" className="inline-flex items-center gap-1 text-sm font-medium text-[#8c704c]">
          Ver colección <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
      {isLoading ? (
        <CatalogSkeleton />
      ) : error ? (
        <p role="alert" className="py-8 text-center text-sm text-rose-700">{error.message}</p>
      ) : products.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">Pronto encontrarás nuevos productos destacados.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
