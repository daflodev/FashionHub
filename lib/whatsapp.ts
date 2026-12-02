import { formatCOP } from "@/lib/currency"
import type { CartItem } from "@/store/useCartStore"

export function buildWhatsAppCheckoutUrl(
  items: CartItem[],
  giftMessage: string,
  subtotal: number,
  shipping: number,
  total: number,
  whatsappNumber = "",
) {
  const lines = items.map((item) => {
    const variant = [item.color, item.size].filter(Boolean).join(" / ")
    const variantLabel = variant ? ` (${variant})` : ""
    return `• ${item.name}${variantLabel} x ${item.quantity}: ${formatCOP(item.unitPrice * item.quantity)}`
  })

  const message = [
    "Hola, quiero finalizar mi compra o recibir asesoría:",
    ...lines,
    giftMessage.trim() ? `Dedicatoria: ${giftMessage.trim()}` : "",
    `Subtotal: ${formatCOP(subtotal)}`,
    `Envío: ${shipping === 0 ? "Gratis" : formatCOP(shipping)}`,
    `Total: ${formatCOP(total)}`,
  ].filter(Boolean).join("\n")

  const phone = whatsappNumber.replace(/\D/g, "")
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}
