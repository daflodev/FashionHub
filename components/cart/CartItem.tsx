"use client"

import { useState } from "react"
import { SafeImage } from "@/components/ui/SafeImage"
import { Minus, Plus, Trash2 } from "lucide-react"
import { useCartStore } from "@/store/useCartStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCOP } from "@/lib/currency"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { toast } from "sonner"

export function CartItem({ item }: { item: import("@/store/useCartStore").CartItem }) {
  const { updateQuantity, removeItem } = useCartStore()
  const [confirmRemoval, setConfirmRemoval] = useState(false)

  const removeConfirmed = () => {
    removeItem(item.variantId)
    setConfirmRemoval(false)
    toast.success("Producto quitado del carrito")
  }

  return (
    <>
      <div className="flex flex-col gap-3 rounded-lg border bg-white p-3 sm:flex-row sm:items-center sm:p-4">
        <SafeImage src={item.imageUrl} alt={item.name} fallbackLabel={item.name} width={80} height={80} className="rounded object-cover" />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{item.name}</h3>
          <p className="text-sm text-slate-500">{item.color} / {item.size}</p>
          <p className="font-semibold text-[#59452d]">{formatCOP(item.unitPrice)}</p>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <Button size="icon" variant="outline" aria-label="Disminuir cantidad" onClick={() => updateQuantity(item.variantId, item.quantity - 1)} disabled={item.quantity <= 1}><Minus className="h-4 w-4" /></Button>
          <Input className="w-12 text-center" value={item.quantity} readOnly aria-label="Cantidad" />
          <Button size="icon" variant="outline" aria-label="Aumentar cantidad" onClick={() => updateQuantity(item.variantId, item.quantity + 1)} disabled={item.quantity >= item.stock}><Plus className="h-4 w-4" /></Button>
          <Button variant="ghost" aria-label={`Quitar ${item.name}`} className="text-red-500" onClick={() => setConfirmRemoval(true)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
      <ConfirmDialog
        open={confirmRemoval}
        onOpenChange={setConfirmRemoval}
        title="Quitar del carrito"
        description={`¿Quieres quitar “${item.name}” del carrito?`}
        confirmLabel="Quitar producto"
        cancelLabel="Seguir comprando"
        variant="destructive"
        onConfirm={removeConfirmed}
      />
    </>
  )
}