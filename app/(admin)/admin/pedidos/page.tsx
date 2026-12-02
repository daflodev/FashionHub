"use client"

import { FormEvent, useCallback, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Download, Search } from "lucide-react"
import { toast } from "sonner"
import { apiRequest, cleanQueryParams } from "@/lib/api/client"
import { formatCOP } from "@/lib/currency"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { PaginationControls } from "@/components/ui/PaginationControls"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { SafeImage } from "@/components/ui/SafeImage"

type OrderStatus = "PENDING" | "PAID" | "PROCESSING" | "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED"

interface OrderItem {
  id: string
  productNameSnapshot: string
  variantLabelSnapshot: string
  unitPrice: string | number
  quantity: number
  variant?: {
    images?: Array<{ url: string; isMain: boolean }>
    product?: { images?: Array<{ url: string; isMain: boolean }> }
  } | null
}

interface AdminOrder {
  id: string
  orderNumber: string
  status: OrderStatus
  customerName: string
  customerEmail: string
  customerPhone: string
  documentType?: string
  documentNumber?: string | null
  department: string
  city: string
  neighborhood: string | null
  addressLine: string
  addressNotes: string | null
  subtotal: string | number
  shippingCost: string | number
  taxTotal: string | number
  discountTotal: string | number
  total: string | number
  carrier: string | null
  trackingNumber: string | null
  createdAt: string
  payments?: Array<{ method: string; status: string }>
  items: OrderItem[]
}

interface OrdersResponse {
  data: AdminOrder[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

const statusOptions: Array<{ value: OrderStatus | ""; label: string }> = [
  { value: "", label: "Todos los estados" },
  { value: "PENDING", label: "Pendiente" },
  { value: "PAID", label: "Pagado" },
  { value: "PROCESSING", label: "En proceso" },
  { value: "PREPARING", label: "En preparación (legado)" },
  { value: "SHIPPED", label: "Enviado" },
  { value: "DELIVERED", label: "Entregado" },
  { value: "CANCELLED", label: "Cancelado" },
]

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  PROCESSING: "En proceso",
  PREPARING: "En preparación",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
}

const statusBadgeClasses: Record<OrderStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-800",
  PROCESSING: "border-blue-200 bg-blue-50 text-blue-800",
  PREPARING: "border-sky-200 bg-sky-50 text-sky-800",
  SHIPPED: "border-blue-200 bg-blue-50 text-blue-800",
  DELIVERED: "border-green-200 bg-green-50 text-green-900",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-800",
}

const fieldClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm"

export default function AdminOrdersPage() {
  const searchParams = useSearchParams()
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [selected, setSelected] = useState<AdminOrder | null>(null)
  const [status, setStatus] = useState<OrderStatus | "">("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState<{
    orderId: string
    status: OrderStatus
    trackingNumber?: string
    carrier?: string
  } | null>(null)
  const [isSavingStatus, setIsSavingStatus] = useState(false)

  const loadOrders = useCallback(async () => {
    setIsLoading(true)
    try {
      const query = cleanQueryParams({ page, limit, status, search: search.trim() })
      const result = await apiRequest<OrdersResponse>(`/orders?${query}`)
      const lastPage = Math.max(1, result.meta.totalPages)
      if (page > lastPage) {
        setPage(lastPage)
        return
      }
      setOrders(result.data)
      setTotal(result.meta.total)
      setTotalPages(lastPage)
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudieron cargar los pedidos")
    } finally {
      setIsLoading(false)
    }
  }, [limit, page, search, status])

  const openOrder = useCallback(async (id: string) => {
    try {
      setSelected(await apiRequest<AdminOrder>(`/orders/${encodeURIComponent(id)}`))
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo cargar el detalle del pedido")
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void loadOrders(), 250)
    return () => window.clearTimeout(timer)
  }, [loadOrders])

  useEffect(() => {
    const orderId = searchParams.get("orderId")
    if (orderId) void openOrder(orderId)
  }, [openOrder, searchParams])

  const updateStatus = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selected) return
    const formData = new FormData(event.currentTarget)
    const body = {
      status: String(formData.get("status")) as OrderStatus,
      trackingNumber: String(formData.get("trackingNumber") ?? "").trim() || undefined,
      carrier: String(formData.get("carrier") ?? "").trim() || undefined,
    }
    setPendingStatusUpdate({
      orderId: selected.id,
      ...body,
    })
  }

  const confirmStatusUpdate = async () => {
    if (!pendingStatusUpdate) return
    setIsSavingStatus(true)
    try {
      await apiRequest(`/orders/${encodeURIComponent(pendingStatusUpdate.orderId)}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: pendingStatusUpdate.status,
          trackingNumber: pendingStatusUpdate.trackingNumber,
          carrier: pendingStatusUpdate.carrier,
        }),
      })
      toast.success("Pedido actualizado")
      setSelected(await apiRequest<AdminOrder>(`/orders/${encodeURIComponent(pendingStatusUpdate.orderId)}`))
      setPendingStatusUpdate(null)
      await loadOrders()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo actualizar el pedido")
      throw caught
    } finally {
      setIsSavingStatus(false)
    }
  }

  const resetFilters = () => {
    setPage(1)
  }

  const exportOrders = async () => {
    setIsExporting(true)
    try {
      const filters = { status, search: search.trim(), limit: 50 }
      const firstPageQuery = cleanQueryParams({ ...filters, page: 1 })
      const firstPage = await apiRequest<OrdersResponse>(`/orders?${firstPageQuery}`)
      const pages = [firstPage]
      for (let firstPageNumber = 2; firstPageNumber <= firstPage.meta.totalPages; firstPageNumber += 5) {
        const batch = await Promise.all(
          Array.from(
            { length: Math.min(5, firstPage.meta.totalPages - firstPageNumber + 1) },
            (_, index) => {
              const query = cleanQueryParams({ ...filters, page: firstPageNumber + index })
              return apiRequest<OrdersResponse>(`/orders?${query}`)
            },
          ),
        )
        pages.push(...batch)
      }
      const exportData = pages.flatMap((response) => response.data)
      const rows = [
        ["Código", "Fecha", "Cliente", "Correo", "Teléfono", "Ciudad", "Estado", "Método de Pago", "Subtotal", "Descuento Combo", "Envío", "Total COP"],
        ...exportData.map((order) => [
          order.orderNumber,
          new Date(order.createdAt).toISOString(),
          order.customerName,
          order.customerEmail,
          order.customerPhone,
          order.city,
          statusLabels[order.status] ?? order.status,
          order.payments?.[0]?.method ?? "No informado",
          Number(order.subtotal),
          Number(order.discountTotal),
          Number(order.shippingCost),
          Number(order.total),
        ]),
      ]
      const csv = `\uFEFF${rows
        .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
        .join("\r\n")}`
      const file = new Blob([csv], { type: "text/csv;charset=utf-8;" })
      const downloadUrl = URL.createObjectURL(file)
      const anchor = document.createElement("a")
      anchor.href = downloadUrl
      anchor.download = `fashionhub-pedidos-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
      toast.success(`${exportData.length} pedidos exportados a CSV`)
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo exportar el CSV")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-[#e7e2da] bg-[#fffefa] px-4 py-6 sm:px-6 lg:px-8">
        <div className="w-full">
          <h1 className="text-2xl font-bold text-slate-900">Pedidos</h1>
          <p className="mt-1 text-sm text-slate-500">Consulta las órdenes y administra su despacho.</p>
        </div>
      </header>

      <main className="w-full space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_260px_auto]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => { setSearch(event.target.value); resetFilters() }}
                placeholder="Buscar por orden, nombre o email"
                className="pl-9"
              />
            </div>
            <select
              className={fieldClass}
              value={status}
              onChange={(event) => { setStatus(event.target.value as OrderStatus | ""); resetFilters() }}
            >
              {statusOptions.map((option) => <option key={option.value || "all"} value={option.value}>{option.label}</option>)}
            </select>
            <Button
              type="button"
              onClick={() => void exportOrders()}
              disabled={isExporting}
              className="w-full bg-[#8c704c] text-white hover:bg-[#725a3c]"
            >
              <Download className="mr-2 h-4 w-4" />
              {isExporting ? "Preparando CSV…" : "Exportar CSV"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Órdenes</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Ítems</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Detalle</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order.id}
                    tabIndex={0}
                    className="cursor-pointer"
                    onClick={() => void openOrder(order.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        void openOrder(order.id)
                      }
                    }}
                  >
                    <TableCell className="font-medium">{order.orderNumber}</TableCell>
                    <TableCell>
                      <p>{order.customerName}</p>
                      <p className="text-xs text-slate-500">{order.customerEmail}</p>
                    </TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleDateString("es-CO")}</TableCell>
                    <TableCell><Badge variant="outline" className={statusBadgeClasses[order.status]}>{statusLabels[order.status] ?? order.status}</Badge></TableCell>
                    <TableCell>{order.items.length}</TableCell>
                    <TableCell className="text-right font-medium">{formatCOP(Number(order.total))}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={(event) => { event.stopPropagation(); void openOrder(order.id) }}>Ver orden</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {isLoading && <TableRow><TableCell colSpan={7} className="py-10 text-center text-slate-500">Cargando pedidos...</TableCell></TableRow>}
                {!isLoading && orders.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-slate-500">No se encontraron pedidos.</TableCell></TableRow>}
              </TableBody>
            </Table>
            </div>
          </CardContent>
            <PaginationControls
              page={page}
              totalPages={totalPages}
              total={total}
              limit={limit}
              itemLabel="pedidos"
              onPageChange={setPage}
              onLimitChange={(value) => { setLimit(value); setPage(1) }}
            />
        </Card>
      </main>

      <OrderDetailsDialog
        order={selected}
        onOpenChange={(open) => { if (!open) setSelected(null) }}
        onSubmit={updateStatus}
      />
      <ConfirmDialog
        open={Boolean(pendingStatusUpdate)}
        onOpenChange={(open) => { if (!open && !isSavingStatus) setPendingStatusUpdate(null) }}
        title="Confirmar actualización del pedido"
        description={pendingStatusUpdate
          ? `El estado cambiará a “${statusLabels[pendingStatusUpdate.status]}” y se guardarán los datos de despacho indicados.`
          : ""}
        confirmLabel="Guardar cambios"
        cancelLabel="Volver"
        isLoading={isSavingStatus}
        onConfirm={confirmStatusUpdate}
      />
    </div>
  )
}

function OrderDetailsDialog({
  order,
  onOpenChange,
  onSubmit,
}: {
  order: AdminOrder | null
  onOpenChange: (open: boolean) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <Dialog open={Boolean(order)} onOpenChange={onOpenChange}>
      {order && (
        <DialogContent className="w-[95vw] max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>Pedido {order.orderNumber}</DialogTitle></DialogHeader>
          <div className="grid gap-5 md:grid-cols-2">
            <section className="space-y-2 rounded-lg border p-4">
              <h3 className="font-semibold">Comprador</h3>
              <p className="text-sm">{order.customerName}</p>
              <p className="text-sm text-slate-600">{order.customerEmail}</p>
              <a href={`tel:${order.customerPhone}`} className="block text-sm text-slate-600 underline-offset-2 hover:underline">{order.customerPhone}</a>
              <a
                href={`https://wa.me/${order.customerPhone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex text-sm font-medium text-emerald-700 underline-offset-2 hover:underline"
              >
                Contactar por WhatsApp
              </a>
              {order.documentNumber && <p className="text-sm text-slate-600">{order.documentType}: {order.documentNumber}</p>}
            </section>
            <section className="space-y-2 rounded-lg border p-4">
              <h3 className="font-semibold">Dirección de entrega</h3>
              <p className="text-sm">{order.addressLine}</p>
              <p className="text-sm text-slate-600">{[order.neighborhood, order.city, order.department].filter(Boolean).join(", ")}</p>
              {order.addressNotes && <p className="text-sm text-slate-600">Notas: {order.addressNotes}</p>}
            </section>
          </div>

          <section className="space-y-3">
            <h3 className="font-semibold">Ítems</h3>
            <div className="overflow-x-auto rounded-lg border">
                <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow><TableHead>Producto</TableHead><TableHead>Variante</TableHead><TableHead>Cantidad</TableHead><TableHead className="text-right">Unitario</TableHead><TableHead className="text-right">Total</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <SafeImage
                            src={
                              item.variant?.images?.find((image) => image.isMain)?.url ??
                              item.variant?.product?.images?.find((image) => image.isMain)?.url ??
                              item.variant?.images?.[0]?.url ??
                              item.variant?.product?.images?.[0]?.url
                            }
                            alt={item.productNameSnapshot}
                            width={40}
                            height={40}
                            className="h-10 w-10 shrink-0 rounded object-cover"
                          />
                          <span>{item.productNameSnapshot}</span>
                        </div>
                      </TableCell>
                      <TableCell>{item.variantLabelSnapshot || "—"}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatCOP(Number(item.unitPrice))}</TableCell>
                      <TableCell className="text-right">{formatCOP(Number(item.unitPrice) * item.quantity)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="ml-auto max-w-xs space-y-1 text-sm">
              <MoneyLine label="Subtotal" amount={order.subtotal} />
              <MoneyLine label="Envío" amount={order.shippingCost} />
              <MoneyLine label="Impuestos" amount={order.taxTotal} />
              <MoneyLine label="Descuento" amount={order.discountTotal} />
              <MoneyLine label="Total" amount={order.total} strong />
            </div>
          </section>

          <form onSubmit={onSubmit} className="grid gap-4 rounded-lg border p-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="order-status">Estado</Label>
              <select id="order-status" name="status" className={fieldClass} defaultValue={order.status}>
                {statusOptions.filter((option) => option.value).map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tracking-number">Número de guía</Label>
              <Input id="tracking-number" name="trackingNumber" defaultValue={order.trackingNumber ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="carrier">Transportadora</Label>
              <Input id="carrier" name="carrier" defaultValue={order.carrier ?? ""} />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit">Guardar estado y guía</Button>
            </div>
          </form>
        </DialogContent>
      )}
    </Dialog>
  )
}

function MoneyLine({ label, amount, strong = false }: { label: string; amount: string | number; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "border-t pt-2 font-bold text-slate-900" : "text-slate-600"}`}>
      <span>{label}</span>
      <span>{formatCOP(Number(amount))}</span>
    </div>
  )
}
