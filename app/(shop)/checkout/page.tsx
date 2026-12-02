"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2, LoaderCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ShippingForm, type CheckoutBuyer } from "@/components/checkout/ShippingForm"
import { OrderSummary } from "@/components/checkout/OrderSummary"
import { OrderReceiptModal, type ReceiptOrder } from "@/components/order/OrderReceiptModal"
import { apiRequest } from "@/lib/api/client"
import { formatCOP } from "@/lib/currency"
import { useCartStore } from "@/store/useCartStore"
import { buildWhatsAppCheckoutUrl } from "@/lib/whatsapp"
import { siteConfig } from "@/config/site"

interface CheckoutResult extends ReceiptOrder {
  trackingToken: string
  paymentMethod: CheckoutBuyer["paymentMethod"]
}

interface PaymentWebhookResult {
  ok: boolean
  orderCode: string
  orderStatus: string
  paymentStatus: string
  method?: string
  reference?: string | null
  paidAt?: string | null
}

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items)
  const cartSubtotal = useCartStore((state) => state.subtotal)
  const cartDiscount = useCartStore((state) => state.comboDiscount)
  const cartShipping = useCartStore((state) => state.shippingCost)
  const cartTotal = useCartStore((state) => state.total)
  const giftMessage = useCartStore((state) => state.giftMessage)
  const clearCart = useCartStore((state) => state.clearCart)
  const [checkout, setCheckout] = useState<CheckoutResult | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPaying, setIsPaying] = useState(false)
  const [sandboxOpen, setSandboxOpen] = useState(false)
  const [confirmationReady, setConfirmationReady] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [checkoutContact, setCheckoutContact] = useState("")
  const [error, setError] = useState("")

  const subtotal = checkout ? Number(checkout.subtotal) : cartSubtotal
  const shipping = checkout
    ? Number(checkout.shippingCost)
    : cartShipping
  const discount = checkout ? Number(checkout.discountTotal) : cartDiscount
  const total = checkout ? Number(checkout.total) : cartTotal
  const whatsAppUrl = buildWhatsAppCheckoutUrl(items, giftMessage, subtotal, shipping, total, siteConfig.contact.whatsapp)
  const summaryItems = checkout
    ? checkout.items.map((item) => ({
        name: item.productNameSnapshot,
        variantLabel: item.variantLabelSnapshot,
        price: Number(item.unitPrice),
        quantity: item.quantity,
      }))
    : items.map((item) => ({
        name: item.name,
        variantLabel: [item.color, item.size].filter(Boolean).join(" / "),
        price: item.unitPrice,
        quantity: item.quantity,
      }))

  const createOrder = async (buyer: CheckoutBuyer) => {
    setError("")
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          customerName: buyer.customerName,
          customerEmail: buyer.customerEmail,
          customerPhone: buyer.customerPhone,
          documentType: buyer.documentType,
          documentNumber: buyer.documentNumber,
          department: buyer.department,
          city: buyer.city,
          neighborhood: buyer.neighborhood,
          addressLine: buyer.addressLine,
          addressNotes: [
            buyer.addressNotes,
            buyer.giftMessage ? `Dedicatoria para regalo: ${buyer.giftMessage}` : "",
          ].filter(Boolean).join("\n") || undefined,
          paymentMethod: buyer.paymentMethod,
          items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
        }),
      })
      const result = await response.json() as CheckoutResult | { error?: string }
      if (!response.ok) {
        throw new Error("error" in result && result.error ? result.error : "No se pudo crear el pedido")
      }
      if (!("orderNumber" in result)) {
        throw new Error("La respuesta no contiene el número de pedido")
      }
      const createdOrder: CheckoutResult = { ...result, paymentMethod: buyer.paymentMethod }
      setCheckout(createdOrder)
      setCheckoutContact(buyer.customerEmail)
      clearCart()
      if (buyer.paymentMethod === "COD") {
        setConfirmationReady(true)
        toast.success("Pedido creado para pago contra entrega")
      } else {
        setConfirmationReady(false)
        setSandboxOpen(true)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo crear el pedido")
    } finally {
      setIsSubmitting(false)
    }
  }

  const simulatePayment = async (status: "APPROVED" | "DECLINED") => {
    if (!checkout) return
    setIsPaying(true)
    try {
      const result = await apiRequest<PaymentWebhookResult>("/payments/webhook", {
        method: "POST",
        body: JSON.stringify({
          orderCode: checkout.orderNumber,
          status,
          transactionId: `SIM-${crypto.randomUUID()}`,
          method: checkout.paymentMethod,
        }),
      })
      setCheckout((current) => current ? {
        ...current,
        status: result.orderStatus,
        payments: [{
          method: result.method ?? current.paymentMethod,
          status: result.paymentStatus,
          reference: result.reference ?? null,
          paidAt: result.paidAt ?? null,
        }],
      } : current)
      setSandboxOpen(false)
      setConfirmationReady(true)
      if (result.paymentStatus === "APPROVED") {
        toast.success("Pago aprobado. Tu orden está confirmada.")
      } else {
        toast.error("Pago rechazado. Tu orden queda pendiente para intentar nuevamente.")
      }
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo simular el pago")
    } finally {
      setIsPaying(false)
    }
  }

  const payLater = () => {
    setSandboxOpen(false)
    setConfirmationReady(true)
    toast.info("Tu pedido quedó pendiente de pago")
  }

  return (
    <div className="min-h-screen bg-[#faf8f4] py-10 sm:py-12 lg:py-16">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <h1 className="mb-8 font-serif text-3xl text-[#3d342a]">Finalizar compra</h1>

        {items.length === 0 && !checkout ? (
          <Card className="mx-auto max-w-xl text-center">
            <CardContent className="space-y-4 p-8">
              <p className="text-slate-600">Tu carrito está vacío.</p>
              <Button asChild><Link href="/productos">Volver a la tienda</Link></Button>
            </CardContent>
          </Card>
        ) : confirmationReady && checkout ? (
          <Card className="mx-auto max-w-3xl border-[#e9e0d4] bg-white shadow-sm">
            <CardContent className="space-y-5 p-6 text-center sm:p-10">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f0e7d9] text-[#8c704c]">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9b7b52]">FashionHub</p>
                <h2 className="mt-2 font-serif text-3xl text-[#3d342a]">
                  {checkout.payments?.[0]?.status === "APPROVED" ? "Pedido confirmado" : "Pedido recibido"}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Orden <strong>{checkout.orderNumber}</strong> · Estado de pago: <strong>{checkout.payments?.[0]?.status ?? "PENDING"}</strong>
                </p>
                {checkout.payments?.[0]?.status === "DECLINED" && (
                  <p role="status" className="mt-2 text-sm text-rose-700">
                    El pago fue rechazado. Tu pedido sigue pendiente y puedes intentarlo nuevamente.
                  </p>
                )}
              </div>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                {checkout.paymentMethod !== "COD" && checkout.payments?.[0]?.status !== "APPROVED" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setConfirmationReady(false)
                      setSandboxOpen(true)
                    }}
                  >
                    {checkout.payments?.[0]?.status === "DECLINED" ? "Intentar pagar nuevamente" : "Completar pago"}
                  </Button>
                )}
                <Button type="button" className="bg-[#3d342a] text-white hover:bg-[#594c3c]" onClick={() => setReceiptOpen(true)}>
                  Ver comprobante
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/rastreo?orden=${encodeURIComponent(checkout.orderNumber)}&contact=${encodeURIComponent(checkoutContact)}`}>
                    Rastrear pedido
                  </Link>
                </Button>
                <Button asChild variant="ghost"><Link href="/productos">Seguir comprando</Link></Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                {!checkout ? (
                  <ShippingForm isSubmitting={isSubmitting} onSubmit={createOrder} />
                ) : (
                  null
                )}
                {!checkout && items.length > 0 && (
                  <Button asChild variant="outline" className="w-full border-[#25D366] text-[#167a3b] hover:bg-[#effbf3]">
                    <a href={whatsAppUrl} target="_blank" rel="noreferrer">
                      Finalizar / Asesoría por WhatsApp
                    </a>
                  </Button>
                )}
                {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
              </div>

              <div className="lg:col-span-5">
                    <OrderSummary items={summaryItems} total={total} subtotal={subtotal} shipping={shipping} comboDiscount={discount} />
              </div>
            </div>
          </>
        )}
      </div>
      <Dialog
        open={sandboxOpen}
        onOpenChange={(open) => {
          setSandboxOpen(open)
          if (!open && checkout) setConfirmationReady(true)
        }}
      >
        <DialogContent className="w-[95vw] max-h-[90vh] max-w-lg overflow-y-auto rounded-2xl border-[#e9e0d4] bg-[#fffdf9]">
          <DialogHeader className="text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9b7b52]">Pasarela de demostración</p>
            <DialogTitle className="font-serif text-2xl text-[#3d342a]">Pago seguro · Sandbox</DialogTitle>
            <DialogDescription>Esta simulación no realiza ningún cobro real.</DialogDescription>
          </DialogHeader>
          {checkout && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#f7f3ed] p-4">
                <p className="text-xs text-slate-500">Orden {checkout.orderNumber}</p>
                <p className="mt-1 text-2xl font-semibold text-[#3d342a]">{formatCOP(Number(checkout.total))}</p>
                <p className="mt-1 text-xs text-slate-500">Método: {checkout.paymentMethod.replace("_", " ")}</p>
              </div>
              <Button type="button" disabled={isPaying} className="h-11 w-full bg-emerald-700 text-white hover:bg-emerald-800" onClick={() => void simulatePayment("APPROVED")}>
                {isPaying ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                Simular Pago Aprobado
              </Button>
              <Button type="button" disabled={isPaying} variant="destructive" className="h-11 w-full" onClick={() => void simulatePayment("DECLINED")}>
                Simular Pago Rechazado
              </Button>
              <Button type="button" disabled={isPaying} variant="outline" className="h-11 w-full" onClick={payLater}>
                Pagar más tarde
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <OrderReceiptModal open={receiptOpen} onOpenChange={setReceiptOpen} order={checkout} />
    </div>
  )
}