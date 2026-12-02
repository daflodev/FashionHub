"use client"

import { useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ProductCard } from "./ProductCard"
import { useProducts } from "@/hooks/useProducts"
import type { Audience, Material, ProductFilters } from "@/lib/api/types"
import { CatalogSkeleton } from "./CatalagSkeleton"
import { CatalogFilters } from "./CatalogFilters"
import { PaginationControls } from "@/components/ui/PaginationControls"

const audiences: Audience[] = ["HOMBRE", "MUJER", "NINOS", "UNISEX"]
const materials: Material[] = [
  "ORO",
  "PLATA",
  "FANTASIA",
  "ACERO_INOXIDABLE",
  "ALGODON",
  "POLIESTER",
  "CUERO",
  "ACETATO",
  "OTRO",
]

function positiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function nonNegativeNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

export function CatalogGrid() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const gridRef = useRef<HTMLDivElement>(null)
  const previousPage = useRef(positiveInteger(searchParams.get("page"), 1))
  const pendingScroll = useRef(false)
  const category = searchParams.get("category") ?? searchParams.get("categoria")
  const rawAudience = searchParams.get("audience") ?? searchParams.get("genero")
  const normalizedAudience = rawAudience?.toUpperCase()
  const rawMaterial = searchParams.get("material")?.toUpperCase()
  const rawSort = searchParams.get("sort")
  const rawFeatured = searchParams.get("isFeatured")
  const sort =
    rawSort === "price_asc" || rawSort === "price_desc" || rawSort === "newest"
      ? rawSort
      : undefined
  const filters: ProductFilters = {
    category: category || undefined,
    audience: audiences.includes(normalizedAudience as Audience)
      ? (normalizedAudience as Audience)
      : undefined,
    material: materials.includes(rawMaterial as Material)
      ? (rawMaterial as Material)
      : undefined,
    style: searchParams.get("style") || undefined,
    size: searchParams.get("size") || undefined,
    color: searchParams.get("color") || undefined,
    minPrice: nonNegativeNumber(searchParams.get("minPrice")),
    maxPrice: nonNegativeNumber(searchParams.get("maxPrice")),
    isFeatured: rawFeatured === "true" ? true : rawFeatured === "false" ? false : undefined,
    search: searchParams.get("search") || undefined,
    sort,
    page: positiveInteger(searchParams.get("page"), 1),
    limit: positiveInteger(searchParams.get("limit"), 12),
  }

  const { data: products, meta, isLoading, error } = useProducts(filters)
  const page = filters.page ?? 1

  useEffect(() => {
    if (previousPage.current !== page) {
      previousPage.current = page
      pendingScroll.current = true
    }
    if (pendingScroll.current && !isLoading && gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
      pendingScroll.current = false
    }
  }, [isLoading, page])

  useEffect(() => {
    const lastPage = Math.max(1, meta?.totalPages ?? 1)
    if (!meta || page <= lastPage) return
    const next = new URLSearchParams(searchParams.toString())
    next.set("page", String(lastPage))
    router.replace(`/productos?${next}`, { scroll: false })
  }, [meta, page, router, searchParams])

  const updatePagination = (nextPage: number, nextLimit = filters.limit ?? 12) => {
    const next = new URLSearchParams(searchParams.toString())
    next.set("page", String(nextPage))
    next.set("limit", String(nextLimit))
    router.push(`/productos?${next}`, { scroll: false })
  }

  return (
    <div className="space-y-7">
      <CatalogFilters totalResults={meta?.total} />
      {isLoading ? (
        <CatalogSkeleton />
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-rose-100 bg-white px-6 py-16 text-center text-slate-500">{error.message}</div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#ece3d7] bg-white px-6 py-16 text-center text-slate-500">No hay productos para estos filtros.</div>
      ) : (
        <>
          <div id="product-grid" ref={gridRef} className="scroll-mt-28 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          {meta && (
            <PaginationControls
              page={page}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={meta.limit}
              itemLabel="productos"
              onPageChange={(nextPage) => updatePagination(nextPage)}
              onLimitChange={(nextLimit) => updatePagination(1, nextLimit)}
            />
          )}
        </>
      )}
    </div>
  )
}