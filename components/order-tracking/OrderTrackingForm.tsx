"use client"

import { useCallback, useEffect, useState } from "react"
import { FileText, Search, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { apiRequest } from "@/lib/api/client"
import { OrderReceiptModal, type ReceiptOrder } from "@/components/order/OrderReceiptModal"

interface TrackedOrder extends ReceiptOrder {
  carrier: string | null
  trackingNumber: string | null
}

const orderStatuses: Record<string, string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  PREPARING: "En preparación",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
}

export function OrderTrackingForm({
  initialOrderNumber = "",
  initialContact = "",
}: {
  initialOrderNumber?: string
  initialContact?: string
}) {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber)
  const [contact, setContact] = useState(initialContact)
  const [order, setOrder] = useState<TrackedOrder | null>(null)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)

  const loadOrder = useCallback(async (number: string, contactValue: string) => {
    setError("")
    setOrder(null)
    setIsLoading(true)
    try {
      const query = new URLSearchParams({ contact: contactValue })
      const result = await apiRequest<TrackedOrder>(
        `/orders/track/${encodeURIComponent(number.trim())}?${query.toString()}`,
      )
      setOrder(result)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo consultar el pedido")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (initialOrderNumber?.trim() && initialContact?.trim()) {
      void loadOrder(initialOrderNumber, initialContact)
    }
  }, [initialContact, initialOrderNumber, loadOrder])

  const trackOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void loadOrder(orderNumber, contact)
  }

  return (
    <>
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Consulta tu pedido
          </CardTitle>
          <p className="text-sm text-slate-500">
            Ingresa el número de pedido y el email o teléfono usado al comprar.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={trackOrder} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="orderNumber" className="text-sm font-medium">Número de pedido</label>
              <Input
                id="orderNumber"
                required
                value={orderNumber}
                onChange={(event) => setOrderNumber(event.target.value)}
                placeholder="FH-..."
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="contact" className="text-sm font-medium">Email o teléfono</label>
              <Input
                id="contact"
                required
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                autoComplete="email"
                placeholder="correo@ejemplo.com o 3001234567"
              />
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
              <Search className="h-4 w-4" />
              {isLoading ? "Buscando..." : "Rastrear pedido"}
            </Button>
          </form>
          {error && <p role="alert" className="mt-4 text-sm text-rose-600">{error}</p>}
        </CardContent>
      </Card>

      {order && (
        <Card>
          <CardHeader>
            <CardTitle>Pedido {order.orderNumber}</CardTitle>
            <p className="text-sm text-slate-500">
              Estado: <strong>{orderStatuses[order.status] ?? order.status}</strong>
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {order.trackingNumber && (
              <p className="text-sm">
                Guía{order.carrier ? ` · ${order.carrier}` : ""}: <strong>{order.trackingNumber}</strong>
              </p>
            )}
            <Button type="button" variant="outline" onClick={() => setReceiptOpen(true)}>
              <FileText className="h-4 w-4" /> Ver comprobante
            </Button>
            <ul className="divide-y">
              {order.items.map((item, index) => (
                <li key={`${item.productNameSnapshot}-${index}`} className="py-3 text-sm">
                  <span className="font-medium">{item.productNameSnapshot}</span>
                  {item.variantLabelSnapshot && <span className="text-slate-500"> · {item.variantLabelSnapshot}</span>}
                  <span className="ml-2 text-slate-500">× {item.quantity}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
    <OrderReceiptModal open={receiptOpen} onOpenChange={setReceiptOpen} order={order} />
    </>
  )
}
