"use client"

import { useCartStore } from "@/store/useCartStore"
import { CartButton } from "../ui/CartButton"

export function CartWidget() {
  const cartItems = useCartStore((state) => state.items)
  const openCart = useCartStore((state) => state.openCart)
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <>
      <CartButton
        count={totalItems}
        onClick={openCart}
        aria-label={`Abrir carrito${totalItems ? `, ${totalItems} artículos` : ""}`}
        className="text-[#7b674d] hover:bg-[#f1e9dd] hover:text-[#59452d]"
      />
    </>
  )
}