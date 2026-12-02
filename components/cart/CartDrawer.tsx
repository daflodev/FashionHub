"use client"

import { useState } from "react"
import Link from "next/link"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatCOP } from "@/lib/currency"
import { buildWhatsAppCheckoutUrl } from "@/lib/whatsapp"
import { useCartStore } from "@/store/useCartStore"
import { CART_PRICING } from "@/store/useCartStore"
import { siteConfig } from "@/config/site"
import { SafeImage } from "@/components/ui/SafeImage"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { toast } from "sonner"

export function CartDrawer() {
  const items = useCartStore((state) => state.items)
  const subtotal = useCartStore((state) => state.subtotal)
  const comboDiscount = useCartStore((state) => state.comboDiscount)
  const shippingCost = useCartStore((state) => state.shippingCost)
  const total = useCartStore((state) => state.total)
  const giftMessage = useCartStore((state) => state.giftMessage)
  const isOpen = useCartStore((state) => state.isDrawerOpen)
  const openCart = useCartStore((state) => state.openCart)
  const closeCart = useCartStore((state) => state.closeCart)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const [pendingRemoval, setPendingRemoval] = useState<{ variantId: string; name: string } | null>(null)
  const discountedSubtotal = subtotal - comboDiscount
  const progress = CART_PRICING.freeShippingThreshold > 0
    ? Math.min(100, (discountedSubtotal / CART_PRICING.freeShippingThreshold) * 100)
    : 100
  const itemCount = items.reduce((count, item) => count + item.quantity, 0)
  const whatsAppUrl = buildWhatsAppCheckoutUrl(items, giftMessage, subtotal, shippingCost, total, siteConfig.contact.whatsapp)

  return (
    <>
    <Sheet open={isOpen} onOpenChange={(open) => open ? openCart() : closeCart()}>
      <SheetContent side="right" className="flex h-full w-[min(100vw,440px)] flex-col gap-0 border-l border-[#ece3d7] bg-[#fffdf9] p-0">
        <SheetHeader className="border-b border-[#eee7dd] px-5 py-5 text-left">
          <SheetTitle className="flex items-center gap-2 font-serif text-2xl text-[#3d342a]">
            <ShoppingBag className="h-5 w-5 text-[#8c704c]" />
            Tu carrito
            <span className="text-sm font-normal text-slate-500">({itemCount})</span>
          </SheetTitle>
          <SheetDescription className="sr-only">Revisa tus artículos, descuentos y opciones de compra.</SheetDescription>
          <div className="pt-2">
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              {shippingCost === 0 && itemCount > 0 ? (
                <span className="font-medium text-emerald-700">¡Tienes envío gratis!</span>
              ) : (
                <span className="text-slate-600">
                  Te faltan <strong>{formatCOP(Math.max(0, CART_PRICING.freeShippingThreshold - discountedSubtotal))}</strong> para el envío gratis
                </span>
              )}
              <span className="shrink-0 text-slate-500">{Math.round(progress)}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Progreso para obtener envío gratis"
              aria-valuemin={0}
              aria-valuemax={CART_PRICING.freeShippingThreshold}
              aria-valuenow={Math.min(discountedSubtotal, CART_PRICING.freeShippingThreshold)}
              className="h-2 overflow-hidden rounded-full bg-[#eee7dd]"
            >
              <div className="h-full rounded-full bg-[#9a7a4f] transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full min-h-56 flex-col items-center justify-center text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3ede4] text-[#8c704c]">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <p className="mt-4 font-medium text-[#40372d]">Tu carrito está esperando algo especial</p>
              <p className="mt-1 text-sm text-slate-500">Explora la colección para encontrar tu próximo favorito.</p>
              <Button asChild className="mt-5 rounded-full bg-[#8c704c] text-white hover:bg-[#725a3c]">
                <Link href="/productos" onClick={closeCart}>Explorar colección</Link>
              </Button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-3 border-b border-[#eee7dd] pb-4 last:border-0">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#f0e7d9]">
                    {item.imageUrl ? (
                      <SafeImage src={item.imageUrl} alt={item.name} fallbackLabel={item.name} fill unoptimized className="object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center font-serif text-2xl text-[#8c704c]">F</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/productos/${item.slug}`} onClick={closeCart} className="line-clamp-2 text-sm font-medium text-[#40372d] hover:text-[#8c704c]">
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-slate-500">{[item.color, item.size].filter(Boolean).join(" / ") || item.sku}</p>
                      </div>
                      <Button type="button" size="icon" variant="ghost" aria-label={`Quitar ${item.name}`} onClick={() => setPendingRemoval({ variantId: item.variantId, name: item.name })} className="-mr-2 -mt-2 h-8 w-8 shrink-0 text-slate-400 hover:text-rose-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-center rounded-full border border-[#e8dfd3]">
                        <Button type="button" variant="ghost" size="icon" aria-label="Disminuir cantidad" disabled={item.quantity <= 1} onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="h-8 w-8 rounded-full">
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="min-w-7 text-center text-xs font-medium">{item.quantity}</span>
                        <Button type="button" variant="ghost" size="icon" aria-label="Aumentar cantidad" disabled={item.quantity >= item.stock} onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="h-8 w-8 rounded-full">
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <span className="text-sm font-semibold text-[#40372d]">{formatCOP(item.unitPrice * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-[#eee7dd] bg-white px-5 py-5">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span><span>{formatCOP(subtotal)}</span>
            </div>
            {comboDiscount > 0 && (
              <div className="flex justify-between text-sm font-medium text-emerald-700">
                <span>Descuento combo ({CART_PRICING.comboDiscountPercent}%)</span><span>-{formatCOP(comboDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-slate-600">
              <span>Envío</span><span>{shippingCost === 0 ? "Gratis" : formatCOP(shippingCost)}</span>
            </div>
            <div className="flex justify-between border-t border-[#eee7dd] pt-3 text-base font-semibold text-[#40372d]">
              <span>Total</span><span>{formatCOP(total)}</span>
            </div>
            <Button asChild className="w-full rounded-full bg-[#8c704c] text-white hover:bg-[#725a3c]">
              <Link href="/checkout" onClick={closeCart}>Ir al Checkout</Link>
            </Button>
            <Button type="button" variant="outline" className="w-full rounded-full border-[#25D366] text-[#167a3b] hover:bg-[#effbf3]" onClick={() => window.open(whatsAppUrl, "_blank", "noopener,noreferrer")}>
              Pedir por WhatsApp
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
    <ConfirmDialog
      open={Boolean(pendingRemoval)}
      onOpenChange={(open) => { if (!open) setPendingRemoval(null) }}
      title="Quitar del carrito"
      description={pendingRemoval ? `¿Quieres quitar “${pendingRemoval.name}” del carrito?` : ""}
      confirmLabel="Quitar producto"
      cancelLabel="Seguir comprando"
      variant="destructive"
      onConfirm={() => {
        if (!pendingRemoval) return
        removeItem(pendingRemoval.variantId)
        toast.success("Producto quitado del carrito")
        setPendingRemoval(null)
      }}
    />
    </>
  )
}
