"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { LoaderCircle, Search } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { SafeImage } from "@/components/ui/SafeImage"
import { formatCOP } from "@/lib/currency"
import { productsService } from "@/lib/api/services"
import type { MappedProduct } from "@/lib/api/mappers"

const QUICK_SEARCHES = ["Oro 18k", "Plata 925", "Gafas", "Set"]

export function SearchCommandModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [query, setQuery] = useState("")
  const [products, setProducts] = useState<MappedProduct[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const searchTerm = query.trim()
    if (!open || !searchTerm) {
      setProducts([])
      setError("")
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    const timeout = window.setTimeout(async () => {
      setIsLoading(true)
      setError("")
      try {
        const response = await productsService.getProducts(
          { search: searchTerm, limit: 6 },
          controller.signal,
        )
        if (!controller.signal.aborted) setProducts(response.data.slice(0, 6))
      } catch (caught) {
        if (!controller.signal.aborted) {
          setProducts([])
          setError(caught instanceof Error ? caught.message : "No se pudo completar la búsqueda")
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }, 300)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [open, query])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        onOpenChange(!open)
      }
    }

    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [onOpenChange, open])

  const close = () => {
    onOpenChange(false)
    setQuery("")
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (nextOpen ? onOpenChange(true) : close())}>
      <DialogContent className="w-[95vw] max-w-2xl gap-0 overflow-hidden rounded-2xl border-[#e9e0d4] bg-[#fffdf9] p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Buscar productos</DialogTitle>
          <DialogDescription>Encuentra productos de FashionHub en tiempo real.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 border-b border-[#eee7dd] px-5 py-4">
          {isLoading ? (
            <LoaderCircle className="h-5 w-5 shrink-0 animate-spin text-[#8c704c]" />
          ) : (
            <Search className="h-5 w-5 shrink-0 text-[#8c704c]" />
          )}
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="¿Qué estás buscando?"
            aria-label="Buscar productos"
            className="h-11 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0"
          />
          <kbd className="hidden shrink-0 rounded border border-[#e8dfd3] bg-white px-2 py-1 text-[10px] text-slate-500 sm:inline">
            ESC
          </kbd>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <section aria-label="Búsquedas populares">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Búsquedas rápidas
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-full border border-[#e8dfd3] bg-white px-3 py-2 text-sm text-[#594c3c] transition-colors hover:border-[#b49a74] hover:bg-[#faf7f1]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>
          ) : error ? (
            <p role="alert" className="py-8 text-center text-sm text-rose-700">{error}</p>
          ) : products.length > 0 ? (
            <div className="space-y-1">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/productos/${product.slug}`}
                  onClick={close}
                  className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[#f7f3ed]"
                >
                  <SafeImage
                    src={product.images[0]}
                    alt={product.name}
                    fallbackLabel={product.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-[#40372d]">{product.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{product.category}</span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-[#594c3c]">{formatCOP(product.price)}</span>
                </Link>
              ))}
            </div>
          ) : isLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">Buscando productos…</p>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">No encontramos productos para “{query.trim()}”.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
