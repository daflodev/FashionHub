"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { formatCOP } from "@/lib/currency"

export interface ReceiptOrder {
  orderNumber: string
  status: string
  createdAt: string
  customerName: string
  department: string
  city: string
  neighborhood: string | null
  addressLine: string
  addressNotes: string | null
  subtotal: string | number
  taxTotal: string | number
  shippingCost: string | number
  discountTotal: string | number
  total: string | number
  items: Array<{
    productNameSnapshot: string
    variantLabelSnapshot: string
    unitPrice: string | number
    quantity: number
  }>
  payments?: Array<{
    method: string
    status: string
    reference?: string | null
    paidAt?: string | null
  }>
}

const paymentMethodLabels: Record<string, string> = {
  WOMPI_CARD: "Tarjeta · Wompi Sandbox",
  PSE: "PSE · Wompi Sandbox",
  NEQUI: "Nequi / DaviPlata",
  COD: "Pago contra entrega",
}

const paymentStatusLabels: Record<string, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobado",
  DECLINED: "Rechazado",
  REFUNDED: "Reembolsado",
}

export function OrderReceiptModal({
  open,
  onOpenChange,
  order,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: ReceiptOrder | null
}) {
  const payment = order?.payments?.[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {order && (
        <DialogContent
          data-receipt-dialog
          className="w-[95vw] max-h-[90vh] max-w-3xl overflow-y-auto rounded-2xl border-[#e9e0d4] bg-[#fffdf9] p-5 sm:p-8"
        >
          <DialogHeader className="border-b border-[#e9e0d4] pb-5 text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9b7b52]">FashionHub · Comprobante de compra</p>
            <DialogTitle className="mt-2 font-serif text-3xl text-[#3d342a]">Gracias por tu pedido</DialogTitle>
            <DialogDescription>Conserva este comprobante para consultar los detalles de tu compra.</DialogDescription>
          </DialogHeader>

          <div className="space-y-6 text-sm text-[#40372d]">
            <div className="grid gap-3 rounded-xl bg-[#f7f3ed] p-4 sm:grid-cols-2">
              <ReceiptField label="Código de orden" value={order.orderNumber} />
              <ReceiptField label="Fecha" value={new Date(order.createdAt).toLocaleString("es-CO")} />
              <ReceiptField label="Estado del pedido" value={order.status} />
              <ReceiptField label="Estado de pago" value={paymentStatusLabels[payment?.status ?? ""] ?? payment?.status ?? "Pendiente"} />
              <ReceiptField label="Método de pago" value={paymentMethodLabels[payment?.method ?? ""] ?? payment?.method ?? "No disponible"} />
            </div>

            <section>
              <h3 className="font-semibold">Datos de envío</h3>
              <p className="mt-2">{order.customerName}</p>
              <p className="text-slate-600">{order.addressLine}</p>
              <p className="text-slate-600">
                {[order.neighborhood, order.city, order.department].filter(Boolean).join(", ")}
              </p>
              {order.addressNotes && <p className="mt-1 text-slate-600">Indicaciones: {order.addressNotes}</p>}
            </section>

            <section>
              <h3 className="mb-2 font-semibold">Productos</h3>
              <div className="overflow-x-auto rounded-lg border border-[#e9e0d4]">
                <table className="w-full min-w-[560px] text-left">
                  <thead className="bg-[#f7f3ed] text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Producto / variante</th>
                      <th className="px-3 py-2.5 text-center">Cant.</th>
                      <th className="px-3 py-2.5 text-right">Precio</th>
                      <th className="px-3 py-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item, index) => (
                      <tr key={`${item.productNameSnapshot}-${index}`} className="border-t border-[#eee7dd]">
                        <td className="px-3 py-3">
                          <p className="font-medium">{item.productNameSnapshot}</p>
                          {item.variantLabelSnapshot && <p className="text-xs text-slate-500">{item.variantLabelSnapshot}</p>}
                        </td>
                        <td className="px-3 py-3 text-center">{item.quantity}</td>
                        <td className="px-3 py-3 text-right">{formatCOP(Number(item.unitPrice))}</td>
                        <td className="px-3 py-3 text-right font-medium">{formatCOP(Number(item.unitPrice) * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="ml-auto max-w-sm space-y-2 border-t border-[#e9e0d4] pt-4">
              <MoneyLine label="Subtotal" amount={order.subtotal} />
              <MoneyLine label="Ahorro por combo" amount={-Number(order.discountTotal)} />
              <MoneyLine label="Envío" amount={order.shippingCost} />
              {Number(order.taxTotal) > 0 && <MoneyLine label="Impuestos" amount={order.taxTotal} />}
              <MoneyLine label="Total" amount={order.total} strong />
            </div>
          </div>

          <div data-receipt-actions className="flex flex-col-reverse gap-2 border-t border-[#e9e0d4] pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cerrar</Button>
            <Button type="button" className="bg-[#3d342a] text-white hover:bg-[#594c3c]" onClick={() => window.print()}>
              Imprimir / Guardar PDF
            </Button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

function ReceiptField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 font-medium">{value}</p>
    </div>
  )
}

function MoneyLine({ label, amount, strong = false }: { label: string; amount: number | string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "border-t border-[#e9e0d4] pt-2 text-base font-semibold" : "text-slate-600"}`}>
      <span>{label}</span>
      <span>{formatCOP(Number(amount))}</span>
    </div>
  )
}
