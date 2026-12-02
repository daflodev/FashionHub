import { AlertTriangle, Package, ShoppingCart, TrendingUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { formatCOP } from "@/lib/currency"

interface DashboardStatsProps {
  stats: {
    totalProducts: number
    pendingToShip: number
    totalRevenue: number
    lowStockProducts: number
  }
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card className="rounded-2xl border-[#ece3d7] bg-white shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="mb-1 text-sm font-medium text-slate-500">Productos activos</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalProducts}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#eee7dd] bg-[#faf8f4]">
              <Package className="h-5 w-5 text-[#8c704c]" />
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-500">Visibles en la tienda</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#ece3d7] bg-white shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="mb-1 text-sm font-medium text-slate-500">Pedidos por enviar</p>
              <p className="text-2xl font-bold text-slate-900">{stats.pendingToShip}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-blue-100 bg-blue-50">
              <ShoppingCart className="h-5 w-5 text-blue-700" />
            </div>
          </div>
          <p className="mt-4 text-xs text-blue-700">Pendientes de despacho</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#ece3d7] bg-white shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="mb-1 text-sm font-medium text-slate-500">Ingresos totales</p>
              <p className="text-xl font-bold text-slate-900 sm:text-2xl">{formatCOP(stats.totalRevenue)}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50">
              <TrendingUp className="h-5 w-5 text-emerald-700" />
            </div>
          </div>
          <p className="mt-4 text-xs text-emerald-700">Órdenes confirmadas · COP</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#ece3d7] bg-white shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="mb-1 text-sm font-medium text-slate-500">Alertas de inventario bajo</p>
              <p className="text-2xl font-bold text-slate-900">{stats.lowStockProducts}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-100 bg-amber-50">
              <AlertTriangle className="h-5 w-5 text-amber-700" />
            </div>
          </div>
          <p className="mt-4 text-xs text-amber-700">5 unidades o menos</p>
        </CardContent>
      </Card>
    </div>
  )
}