"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, LoaderCircle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatCOP } from "@/lib/currency"
import { productsService } from "@/lib/api/services"
import type { MappedProduct, MappedVariant } from "@/lib/api/mappers"
import { useCartStore } from "@/store/useCartStore"
import { toast } from "sonner"
import { CART_PRICING } from "@/store/useCartStore"
import { SafeImage } from "@/components/ui/SafeImage"

interface SetSelection {
  productId: string
  variantId: string
}

const slotLabels = ["Pieza principal", "Complemento", "Toque final"]
function inStockVariants(product: MappedProduct): MappedVariant[] {
  return product.variants.filter((variant) => variant.isActive && variant.stock > 0)
}

function variantLabel(variant: MappedVariant) {
  return [variant.color, variant.size].filter(Boolean).join(" / ") || variant.sku
}

export default function BuildSetPage() {
  const [products, setProducts] = useState<MappedProduct[]>([])
  const [selections, setSelections] = useState<SetSelection[]>([
    { productId: "", variantId: "" },
    { productId: "", variantId: "" },
    { productId: "", variantId: "" },
  ])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    const controller = new AbortController()
    productsService.getProducts({ limit: 50 }, controller.signal)
      .then(({ data }) => setProducts(data.filter((product) => inStockVariants(product).length > 0)))
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) {
          setError(caught instanceof Error ? caught.message : "No se pudo cargar el catálogo.")
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const chosen = useMemo(() => selections.map((selection) => {
    const product = products.find((candidate) => candidate.id === selection.productId)
    const variant = product?.variants.find((candidate) => candidate.id === selection.variantId)
    return product && variant ? { product, variant } : null
  }), [products, selections])

  const completeSet = chosen.every(Boolean) &&
    new Set(chosen.filter((item): item is NonNullable<typeof item> => item !== null).map(({ product }) => product.categorySlug)).size === 3
  const subtotal = chosen.reduce((sum, item) => sum + (item?.variant.price ?? 0), 0)
  const savings = completeSet
    ? Math.round(subtotal * CART_PRICING.comboDiscountPercent / 100)
    : 0
  const comboTotal = subtotal - savings

  const optionsForSlot = (slot: number) => {
    const occupiedCategories = selections
      .filter((_, index) => index !== slot)
      .map((selection) => products.find((product) => product.id === selection.productId)?.categorySlug)
      .filter(Boolean)
    const occupiedProducts = selections
      .filter((_, index) => index !== slot)
      .map((selection) => selection.productId)

    return products.filter((product) =>
      !occupiedCategories.includes(product.categorySlug) && !occupiedProducts.includes(product.id),
    )
  }

  const selectProduct = (slot: number, productId: string) => {
    const product = products.find((candidate) => candidate.id === productId)
    const variant = product ? inStockVariants(product)[0] : undefined
    setSelections((current) => current.map((selection, index) =>
      index === slot
        ? { productId, variantId: variant?.id ?? "" }
        : selection,
    ))
  }

  const selectVariant = (slot: number, variantId: string) => {
    setSelections((current) => current.map((selection, index) =>
      index === slot ? { ...selection, variantId } : selection,
    ))
  }

  const addSetToCart = () => {
    if (!completeSet) return
    chosen.forEach((selection) => {
      if (!selection) return
      addItem({
        variantId: selection.variant.id,
        productId: selection.product.id,
        categoryId: selection.product.categoryId,
        isActive: selection.variant.isActive,
        slug: selection.product.slug,
        name: selection.product.name,
        sku: selection.variant.sku,
        color: selection.variant.color ?? "",
        size: selection.variant.size ?? "",
        unitPrice: selection.variant.price,
        stock: selection.variant.stock,
        imageUrl: selection.variant.images[0] ?? selection.product.images[0] ?? "",
        quantity: 1,
      })
    })
    toast.success("Las tres piezas se añadieron a tu carrito")
  }

  return (
    <main className="min-h-screen bg-[#faf8f4] pb-16">
      <section className="border-b border-[#eee7dd] bg-[#fcfaf7]">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">
            <Sparkles className="h-4 w-4" /> Estilo en capas
          </p>
          <h1 className="mt-3 font-serif text-4xl text-[#3d342a] sm:text-5xl">Arma tu Set</h1>
          <p className="mt-4 max-w-2xl leading-7 text-[#766e64]">
            Combina tres piezas de categorías diferentes y descubre una propuesta completa para tu estilo.
          </p>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-10">
        <section className="space-y-5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-white py-16 text-sm text-slate-600">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Cargando productos disponibles...
            </div>
          ) : error ? (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>
          ) : products.length === 0 ? (
            <p className="rounded-xl bg-white p-8 text-center text-slate-600">No hay piezas disponibles para armar un set en este momento.</p>
          ) : (
            selections.map((selection, slot) => {
              const product = products.find((candidate) => candidate.id === selection.productId)
              const variants = product ? inStockVariants(product) : []

              return (
                <article key={slot} className="rounded-2xl border border-[#ece3d7] bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0e7d9] text-sm font-semibold text-[#8c704c]">{slot + 1}</span>
                    <div>
                      <h2 className="font-medium text-[#40372d]">{slotLabels[slot]}</h2>
                      <p className="text-xs text-slate-500">Elige una categoría distinta a las otras piezas</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2 text-sm font-medium text-[#594c3c]">
                      Producto
                      <select
                        value={selection.productId}
                        onChange={(event) => selectProduct(slot, event.target.value)}
                        className="h-11 w-full rounded-lg border border-[#e8dfd3] bg-white px-3 text-sm text-slate-700"
                      >
                        <option value="">Selecciona una pieza</option>
                        {optionsForSlot(slot).map((option) => (
                          <option key={option.id} value={option.id}>{option.category} · {option.name}</option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-2 text-sm font-medium text-[#594c3c]">
                      Variante
                      <select
                        value={selection.variantId}
                        onChange={(event) => selectVariant(slot, event.target.value)}
                        disabled={!product}
                        className="h-11 w-full rounded-lg border border-[#e8dfd3] bg-white px-3 text-sm text-slate-700 disabled:bg-slate-50"
                      >
                        <option value="">Selecciona color o talla</option>
                        {variants.map((variant) => (
                          <option key={variant.id} value={variant.id}>
                            {variantLabel(variant)} · {formatCOP(variant.price)} · {variant.stock} disponibles
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {product && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#faf8f4] p-3">
                      <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-[#eee3d2]">
                        {product.images[0] && <SafeImage src={product.images[0]} alt={product.name} fallbackLabel={product.name} fill unoptimized className="object-cover" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#40372d]">{product.category}</p>
                        <p className="text-xs text-slate-500">{product.name}</p>
                      </div>
                      {variants.some((variant) => variant.id === selection.variantId) && (
                        <Check className="ml-auto h-5 w-5 text-emerald-700" />
                      )}
                    </div>
                  )}
                </article>
              )
            })
          )}
        </section>

        <aside className="h-fit rounded-2xl border border-[#ece3d7] bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl text-[#3d342a]">Tu combinación</h2>
          <div className="my-5 space-y-3">
            {chosen.map((selection, index) => (
              <div key={index} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-slate-600">{selection?.product.name ?? slotLabels[index]}</span>
                <span className="shrink-0 font-medium text-[#40372d]">{selection ? formatCOP(selection.variant.price) : "—"}</span>
              </div>
            ))}
          </div>
          <div className="space-y-3 border-t border-[#eee7dd] pt-4 text-sm">
            <div className="flex justify-between text-slate-600"><span>Subtotal de piezas</span><span>{formatCOP(subtotal)}</span></div>
            <div className="flex justify-between font-medium text-emerald-700"><span>Ahorro estimado ({CART_PRICING.comboDiscountPercent}%)</span><span>-{formatCOP(savings)}</span></div>
            <div className="flex justify-between text-base font-semibold text-[#40372d]"><span>Estimado del set</span><span>{formatCOP(comboTotal)}</span></div>
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            El ahorro se muestra como beneficio visual del combo; el total final se confirma al gestionar el pedido.
          </p>
          <Button
            type="button"
            onClick={addSetToCart}
            disabled={!completeSet}
            className="mt-5 w-full bg-[#8c704c] text-white hover:bg-[#725a3c]"
          >
            Añadir las 3 piezas al carrito
          </Button>
        </aside>
      </div>
    </main>
  )
}
