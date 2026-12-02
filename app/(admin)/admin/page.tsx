"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { AlertCircle, ArrowRight, PackageSearch, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { DashboardStats } from "@/components/admin/DashboardStats"
import { AnalyticsCharts } from "@/components/admin/AnalyticsCharts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { apiRequest } from "@/lib/api/client"
import { formatCOP } from "@/lib/currency"

interface DashboardOrder {
  id: string
  orderNumber: string
  customerName: string
  customerEmail: string
  status: string
  total: string | number
  createdAt: string
  items: Array<{ id: string }>
}

interface LowStockVariant {
  id: string
  sku: string
  size: string
  color: string | null
  stock: number
  product: { id: string; name: string; slug: string }
}

interface AdminMetrics {
  totalRevenue: number | string
  ordersByStatus: Record<string, number>
  totalActiveProducts: number
  lowStockVariants: LowStockVariant[]
  recentOrders: DashboardOrder[]
}

const statusLabel: Record<string, string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  PROCESSING: "En proceso",
  PREPARING: "En preparación",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
}

const statusBadgeClasses: Record<string, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-800",
  PROCESSING: "border-blue-200 bg-blue-50 text-blue-800",
  PREPARING: "border-sky-200 bg-sky-50 text-sky-800",
  SHIPPED: "border-blue-200 bg-blue-50 text-blue-800",
  DELIVERED: "border-green-200 bg-green-50 text-green-900",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-800",
}

export default function AdminPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const loadMetrics = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      setMetrics(await apiRequest<AdminMetrics>("/admin/metrics"))
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "No se pudieron cargar las métricas"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadMetrics()
  }, [loadMetrics])

  const ordersByStatus = metrics?.ordersByStatus ?? {}
  const pendingToShip =
    (ordersByStatus.PENDING ?? 0) +
    (ordersByStatus.PAID ?? 0) +
    (ordersByStatus.PROCESSING ?? 0) +
    (ordersByStatus.PREPARING ?? 0)

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-[#e7e2da] bg-[#fffefa] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex w-full items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9b7b52]">Panel administrativo</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Resumen de la tienda</h1>
            <p className="mt-1 text-sm text-slate-500">Ventas, pedidos e inventario en un vistazo.</p>
          </div>
          <Button variant="outline" onClick={() => void loadMetrics()} disabled={isLoading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Actualizar
          </Button>
        </div>
      </header>

      <div className="w-full space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <DashboardStats
          stats={{
            totalProducts: metrics?.totalActiveProducts ?? 0,
            pendingToShip,
            totalRevenue: Number(metrics?.totalRevenue ?? 0),
            lowStockProducts: metrics?.lowStockVariants.length ?? 0,
          }}
        />

        <AnalyticsCharts />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <Card className="overflow-hidden rounded-2xl border-[#ece3d7] shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Últimos pedidos</CardTitle>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/pedidos">Ver pedidos <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto lg:overflow-x-visible">
              <Table className="min-w-[640px] lg:min-w-0 lg:table-fixed">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[28%]">Orden</TableHead>
                    <TableHead className="w-[26%]">Cliente</TableHead>
                    <TableHead className="w-[21%]">Estado</TableHead>
                    <TableHead className="w-[25%] text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metrics?.recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Link className="font-medium text-slate-900 hover:underline" href={`/admin/pedidos?orderId=${encodeURIComponent(order.id)}`}>
                          {order.orderNumber}
                        </Link>
                        <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString("es-CO")}</p>
                      </TableCell>
                      <TableCell>
                        <p className="max-w-[9rem] truncate">{order.customerName}</p>
                        <p className="max-w-40 truncate text-xs text-slate-500">{order.customerEmail}</p>
                      </TableCell>
                      <TableCell><Badge variant="outline" className={`whitespace-nowrap ${statusBadgeClasses[order.status] ?? "border-slate-200 bg-slate-50 text-slate-700"}`}>{statusLabel[order.status] ?? order.status}</Badge></TableCell>
                      <TableCell className="text-right font-medium">{formatCOP(Number(order.total))}</TableCell>
                    </TableRow>
                  ))}
                  {!isLoading && metrics?.recentOrders.length === 0 && (
                    <TableRow><TableCell colSpan={4} className="py-8 text-center text-slate-500">Todavía no hay órdenes.</TableCell></TableRow>
                  )}
                  {isLoading && (
                    <TableRow><TableCell colSpan={4} className="py-8 text-center text-slate-500">Cargando órdenes...</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden rounded-2xl border-[#ece3d7] shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Alertas de inventario bajo</CardTitle>
              <PackageSearch className="h-5 w-5 text-amber-600" />
            </CardHeader>
            <CardContent className="space-y-3">
              {metrics?.lowStockVariants.map((variant) => (
                <Link
                  key={variant.id}
                  href={`/admin/productos?productId=${encodeURIComponent(variant.product.id)}`}
                  className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3 transition hover:border-amber-300 hover:bg-amber-50/50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-900">{variant.product.name}</span>
                    <span className="block text-xs text-slate-500">{variant.sku} · {[variant.size, variant.color].filter(Boolean).join(" / ")}</span>
                  </span>
                  <Badge variant="destructive">{variant.stock} u.</Badge>
                </Link>
              ))}
              {!isLoading && metrics?.lowStockVariants.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">No hay variantes con stock bajo.</p>
              )}
              {isLoading && <p className="py-6 text-center text-sm text-slate-500">Cargando inventario...</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
