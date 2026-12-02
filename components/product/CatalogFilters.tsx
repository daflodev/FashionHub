"use client"

import { useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { LayoutGrid, SlidersHorizontal, Users, X } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCategories } from "@/hooks/useCategories"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"

interface CatalogFiltersProps {
  totalResults?: number
}

export function CatalogFilters({ totalResults }: CatalogFiltersProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: categories } = useCategories()
  const params = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams])

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString())
    const aliases = key === "category" ? ["category", "categoria"] : key === "audience" ? ["audience", "genero"] : [key]
    aliases.forEach((alias) => next.delete(alias))
    if (value && value !== "all") next.set(key, value)
    next.set("page", "1")
    router.replace(next.toString() ? `/productos?${next}` : "/productos", { scroll: false })
  }

  const category = params.get("category") ?? params.get("categoria") ?? ""
  const audience = (params.get("audience") ?? params.get("genero") ?? "").toUpperCase()
  const style = params.get("style") ?? ""
  const sort = params.get("sort") ?? "newest"

  const activeFilters = useMemo(() => {
    const filters: Array<{ key: string; label: string; aliases?: string[] }> = []
    const selectedCategory = params.get("category") ?? params.get("categoria")
    if (selectedCategory) {
      filters.push({
        key: "category",
        label: categories.find((item) => item.slug === selectedCategory)?.name ?? selectedCategory,
        aliases: ["categoria"],
      })
    }

    const selectedAudience = params.get("audience") ?? params.get("genero")
    if (selectedAudience) {
      const labels: Record<string, string> = { HOMBRE: "Hombre", MUJER: "Mujer", NINOS: "Infantil", UNISEX: "Unisex" }
      filters.push({
        key: "audience",
        label: labels[selectedAudience.toUpperCase()] ?? selectedAudience,
        aliases: ["genero"],
      })
    }

    const simpleFilters: Array<[string, string, string]> = [
      ["search", "search", "Búsqueda"],
      ["minPrice", "minPrice", "Desde"],
      ["maxPrice", "maxPrice", "Hasta"],
      ["size", "size", "Talla"],
      ["color", "color", "Color"],
      ["style", "style", "Estilo"],
      ["isFeatured", "isFeatured", "Destacados"],
    ]
    for (const [key, param, label] of simpleFilters) {
      const value = params.get(param)
      if (!value) continue
      filters.push({
        key,
        label: key === "isFeatured" ? (value === "true" ? "Destacados" : "No destacados") : `${label}: ${value}`,
      })
    }
    return filters
  }, [categories, params])

  const removeFilter = (key: string, aliases: string[] = []) => {
    const next = new URLSearchParams(searchParams.toString())
    ;[key, ...aliases].forEach((alias) => next.delete(alias))
    next.set("page", "1")
    router.replace(`/productos?${next}`, { scroll: false })
  }

  const filterPanel = (
    <div className="rounded-2xl border border-[#ece3d7] bg-[#fffdf9]/95 p-4 shadow-[0_12px_30px_-26px_rgba(70,49,26,0.5)] backdrop-blur-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-[#40372d]">
          <SlidersHorizontal className="h-4 w-4 text-[#8c704c]" />
          {typeof totalResults === "number" ? `${totalResults} productos` : "Filtrar productos"}
        </p>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
          Ordenar
          <Select value={sort} onValueChange={(value) => setFilter("sort", value)}>
            <SelectTrigger className="h-9 w-[165px] border-[#e8dfd3] bg-white text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Más recientes</SelectItem>
              <SelectItem value="price_asc">Menor precio</SelectItem>
              <SelectItem value="price_desc">Mayor precio</SelectItem>
            </SelectContent>
          </Select>
        </label>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <Users className="h-3.5 w-3.5" />
          <Select value={audience || "all"} onValueChange={(value) => setFilter("audience", value)}>
            <SelectTrigger className="h-10 w-full border-[#e8dfd3] bg-white text-xs font-normal normal-case tracking-normal">
              <SelectValue placeholder="Todos los públicos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los públicos</SelectItem>
              <SelectItem value="HOMBRE">Hombre</SelectItem>
              <SelectItem value="MUJER">Mujer</SelectItem>
              <SelectItem value="NINOS">Infantil</SelectItem>
              <SelectItem value="UNISEX">Unisex</SelectItem>
            </SelectContent>
          </Select>
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <LayoutGrid className="h-3.5 w-3.5" />
          <Select value={category || "all"} onValueChange={(value) => setFilter("category", value)}>
            <SelectTrigger className="h-10 w-full border-[#e8dfd3] bg-white text-xs font-normal normal-case tracking-normal">
              <SelectValue placeholder="Todas las categorías" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categories.map((item) => (
                <SelectItem key={item.id} value={item.slug}>{item.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Estilo
          <Select value={style || "all"} onValueChange={(value) => setFilter("style", value)}>
            <SelectTrigger className="h-10 w-full border-[#e8dfd3] bg-white text-xs font-normal normal-case tracking-normal">
              <SelectValue placeholder="Todos los estilos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estilos</SelectItem>
              <SelectItem value="Casual">Casual</SelectItem>
              <SelectItem value="Moderna">Moderna</SelectItem>
              <SelectItem value="Elegante">Elegante</SelectItem>
              <SelectItem value="Deportiva">Deportiva</SelectItem>
            </SelectContent>
          </Select>
        </label>
        <div className="flex items-center justify-end text-xs text-slate-500">
          Resultados ordenados por {sort === "price_asc" ? "menor precio" : sort === "price_desc" ? "mayor precio" : "recientes"}
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#eee7dd] pt-3">
          <span className="mr-1 text-xs text-slate-500">Filtros:</span>
          {activeFilters.map((filter) => (
            <button
              key={`${filter.key}:${filter.label}`}
              type="button"
              onClick={() => removeFilter(filter.key, filter.aliases)}
              className="inline-flex items-center gap-1 rounded-full border border-[#e8dfd3] bg-white px-3 py-1 text-xs text-[#594c3c] transition hover:border-[#b49a74] hover:bg-[#f8f2e9]"
            >
              {filter.label}<X className="h-3 w-3" />
            </button>
          ))}
          <button type="button" onClick={() => router.replace("/productos", { scroll: false })} className="ml-auto text-xs font-medium text-[#8c704c] hover:underline">
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  )

  return (
    <div>
      <div className="md:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => setFiltersOpen(true)}
          className="w-full justify-between rounded-xl border-[#e8dfd3] bg-[#fffdf9]"
        >
          <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4 text-[#8c704c]" />Filtrar y ordenar</span>
          <span className="rounded-full bg-[#f1e9dd] px-2 py-0.5 text-xs text-[#594c3c]">{activeFilters.length} activos</span>
        </Button>
        <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
          <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto border-t border-[#e9e0d4] bg-[#fffdf9]">
            <SheetHeader className="mb-4 pr-8 text-left">
              <SheetTitle className="font-serif text-xl text-[#3d342a]">Filtrar y ordenar</SheetTitle>
              <SheetDescription>{typeof totalResults === "number" ? `${totalResults} productos disponibles` : "Ajusta los filtros de la colección"}</SheetDescription>
            </SheetHeader>
            {filterPanel}
          </SheetContent>
        </Sheet>
      </div>
      <div className="hidden md:sticky md:top-[72px] md:z-30 md:block">{filterPanel}</div>
    </div>
  )
}
