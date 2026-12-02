"use client"

import Link from "next/link"
import { Heart, Star, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useCartStore } from "@/store/useCartStore"
import { toast } from "sonner"
import { formatCOP } from "@/lib/currency"
import type { MappedProduct } from "@/lib/api/mappers"
import { useWishlistStore } from "@/store/useWishlistStore"
import { SafeImage } from "@/components/ui/SafeImage"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { useState } from "react"

interface ProductClientProps {
  product: MappedProduct
}
export function ProductCard({ product }: ProductClientProps) {
  const [confirmWishlistRemoval, setConfirmWishlistRemoval] = useState(false)
  const addItem = useCartStore((state) => state.addItem)
  const isWishlisted = useWishlistStore((state) => state.productIds.includes(product.id))
  const toggleProduct = useWishlistStore((state) => state.toggleProduct)
  const availableVariants = product.variants.filter((variant) => variant.isActive && variant.stock > 0)
  const availableColors = [...new Set(availableVariants.map((variant) => variant.color).filter(Boolean))]
  const availableSizes = [...new Set(availableVariants.map((variant) => variant.size).filter(Boolean))]
  const availablePrices = availableVariants.map((variant) => variant.price)
  const minimumPrice = availablePrices.length ? Math.min(...availablePrices) : product.price
  const maximumPrice = availablePrices.length ? Math.max(...availablePrices) : product.price
  const availableStock = availableVariants.reduce((total, variant) => total + variant.stock, 0)
  const swatchColors: Record<string, string> = {
    negro: "#27272a",
    blanco: "#ffffff",
    dorado: "#c29a3d",
    plateado: "#c0c0c0",
    plata: "#c0c0c0",
    rojo: "#b91c1c",
    azul: "#2563eb",
    verde: "#15803d",
    rosa: "#ec4899",
    cafe: "#795548",
    marron: "#795548",
  }

  const handleAddToCart = () => {
  const variant = availableVariants[0]

  if (!variant) {
    toast.error("Este producto no tiene stock disponible")
    return
  }

  addItem({
    variantId: variant.id,
    productId: product.id,
    categoryId: product.categoryId,
    isActive: variant.isActive,
    slug: product.slug,
    name: product.name,
    sku: variant.sku,
    unitPrice: variant.price,
    stock: variant.stock,
    imageUrl: variant.images[0] ?? product.images[0] ?? "",
    quantity: 1,
    color: variant.color,
    size: variant.size,
  })
  toast.success("¡Producto añadido!", {
    description: `${product.name} ha sido agregado a tu carrito.`,
    action: {
      label: "Ver carrito",
      onClick: () => window.location.href = '/cart'
    },
  })
}

  const handleFavorite = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (isWishlisted) {
      setConfirmWishlistRemoval(true)
      return
    }
    toggleProduct(product.id)
    toast.success("Añadido a tu wishlist")
  }

  return (
    <Card className="group overflow-hidden rounded-2xl border-[#ece3d7] bg-white shadow-[0_8px_30px_-24px_rgba(70,49,26,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(70,49,26,0.35)]">
      <CardContent className="p-0">
        
        <div className="relative">
          <Link href={`/productos/${product.slug}`} className="group/image relative block aspect-[4/5] overflow-hidden bg-[#f5f0e9]">
          {product.images[0] ? (
            <SafeImage
              src={product.images[0]}
              alt={product.name}
              fallbackLabel={product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover/image:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#fffaf2] via-[#eee3d2] to-[#d8c6aa] px-5 text-center">
              <span className="font-serif text-3xl text-[#8c704c]">F</span>
              <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7d694e]">FashionHub · Selección especial</span>
              <span className="mt-1 line-clamp-1 text-sm text-[#594c3c]">{product.name}</span>
            </div>
          )}
        </Link>
          <div className="absolute right-3 top-3 z-10">
            <Button
              size="icon"
              variant="ghost"
              onClick={handleFavorite}
              aria-label={isWishlisted ? "Quitar de wishlist" : "Guardar en wishlist"}
              className="h-9 w-9 rounded-full bg-white/90 text-[#9b8973] shadow-sm hover:bg-white hover:text-rose-500"
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
            </Button>
          </div>
          <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1">
            {product.isFeatured ? (
              <Badge className="rounded-full border-0 bg-[#8c704c] px-2.5 py-1 text-[10px] text-white">Destacado</Badge>
            ) : availableStock > 0 && availableStock <= 3 ? (
              <Badge className="rounded-full border-0 bg-amber-100 px-2.5 py-1 text-[10px] text-amber-900">Últimas unidades</Badge>
            ) : null}
            {product.originalPrice && product.originalPrice > product.price && (
              <Badge className="rounded-full border-0 bg-white/90 px-2.5 py-1 text-[10px] text-[#594c3c]">
                -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
              </Badge>
            )}
          </div>
        </div>

        <div className="p-4">
          
          <Link href={`/productos/${product.slug}`}>
            <h3 className="mb-1 line-clamp-1 text-sm font-medium text-[#40372d] transition-colors group-hover:text-[#9b7b52]">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center mb-2.5">
            <div className="flex items-center space-x-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(product.rating) ? "fill-current text-[#b49362]" : "text-[#e7dfd4]"
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-slate-500 ml-1.5">({product.reviews})</span>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-baseline space-x-1.5">
              <span className="text-lg font-semibold text-[#40372d]">
                {minimumPrice !== maximumPrice ? `Desde ${formatCOP(minimumPrice)}` : formatCOP(minimumPrice)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-[#a69c90] line-through">{formatCOP(product.originalPrice)}</span>
              )}
            </div>
          </div>

          <p className={`mb-3 text-xs ${availableStock > 0 ? "text-emerald-700" : "text-rose-600"}`}>
            {availableStock > 0 ? `${availableStock} disponibles` : "Agotado"}
          </p>
          {availableVariants.length > 0 && (
            <div className="mb-3 space-y-1.5">
              {availableColors.length > 0 && (
                <div className="flex items-center gap-1.5" aria-label="Colores disponibles">
                  {availableColors.slice(0, 5).map((color, index) => (
                    <span
                      key={color}
                      title={color}
                      aria-label={color}
                      className="h-3.5 w-3.5 rounded-full border border-black/10 ring-1 ring-white"
                      style={{
                        backgroundColor: swatchColors[color.toLocaleLowerCase()] ?? ["#b49362", "#7d8790", "#a58b84", "#90936d", "#8b6c5a"][index % 5],
                      }}
                    />
                  ))}
                  {availableColors.length > 5 && <span className="text-[10px] text-slate-500">+{availableColors.length - 5}</span>}
                </div>
              )}
              {availableSizes.length > 0 && (
                <p className="truncate text-[10px] text-slate-500">
                  Tallas: <span className="text-slate-700">{availableSizes.slice(0, 4).join(", ")}{availableSizes.length > 4 ? " +" : ""}</span>
                </p>
              )}
            </div>
          )}

          <Button
            onClick={handleAddToCart}
            className="h-9 w-full rounded-full bg-[#8c704c] text-sm font-medium text-white transition-colors hover:bg-[#725a3c]"
            disabled={availableStock === 0}
          >
            <ShoppingCart className="h-3.5 w-3.5 mr-2" />
            Añadir
          </Button>
        </div>
      </CardContent>
      <ConfirmDialog
        open={confirmWishlistRemoval}
        onOpenChange={setConfirmWishlistRemoval}
        title="Quitar de tu wishlist"
        description={`¿Quieres quitar “${product.name}” de tus favoritos?`}
        confirmLabel="Quitar de favoritos"
        cancelLabel="Conservar"
        variant="destructive"
        onConfirm={() => {
          toggleProduct(product.id)
          toast.success("Eliminado de tu wishlist")
        }}
      />
    </Card>
  )
}