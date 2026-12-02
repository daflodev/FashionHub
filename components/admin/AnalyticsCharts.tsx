"use client"

import { useEffect, useState } from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { apiRequest } from "@/lib/api/client"
import { formatCOP } from "@/lib/currency"

interface DailyRevenue {
  date: string
  revenue: number
  orders: number
}

interface CategorySales {
  category: string
  revenue: number
  units: number
}

interface OrderAnalytics {
  dailyRevenue: DailyRevenue[]
  salesByCategory: CategorySales[]
  ordersByStatus: Record<string, number>
}

type ChartMetric = "revenue" | "orders"

export function AnalyticsCharts() {
  const [analytics, setAnalytics] = useState<OrderAnalytics | null>(null)
  const [metric, setMetric] = useState<ChartMetric>("revenue")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    apiRequest<OrderAnalytics>("/orders/admin/analytics", {}, controller.signal)
      .then(setAnalytics)
      .catch((caught) => {
        if (!controller.signal.aborted) {
          setError(caught instanceof Error ? caught.message : "No se pudieron cargar las analíticas")
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const categoryHeight = Math.max(220, (analytics?.salesByCategory.length ?? 0) * 44)

  return (
    <section aria-label="Analítica de ventas" className="grid min-w-0 gap-6 xl:grid-cols-2">
      <Card className="min-w-0 overflow-hidden rounded-2xl border-[#ece3d7] shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg text-[#40372d]">Ingresos últimos 14 días</CardTitle>
            <p className="mt-1 text-sm text-slate-500">Incluye todos los pedidos excepto los cancelados.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              size="sm"
              variant={metric === "revenue" ? "default" : "outline"}
              onClick={() => setMetric("revenue")}
              className={metric === "revenue" ? "bg-[#8c704c] text-white hover:bg-[#725a3c]" : ""}
            >
              Ingresos ($)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={metric === "orders" ? "default" : "outline"}
              onClick={() => setMetric("orders")}
              className={metric === "orders" ? "bg-[#8c704c] text-white hover:bg-[#725a3c]" : ""}
            >
              Pedidos
            </Button>
          </div>
        </CardHeader>
        <CardContent className="min-w-0">
          {error ? (
            <p role="alert" className="py-16 text-center text-sm text-rose-700">{error}</p>
          ) : isLoading ? (
            <p className="py-16 text-center text-sm text-slate-500">Cargando analítica…</p>
          ) : (
            <div className="h-[280px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.dailyRevenue ?? []} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="fashionhubRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#9b7b52" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#9b7b52" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eee7dd" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDay}
                    tick={{ fill: "#8a8176", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={18}
                  />
                  <YAxis
                    width={metric === "revenue" ? 64 : 34}
                    tickFormatter={(value: number) => metric === "revenue" ? compactCOP(value) : String(value)}
                    tick={{ fill: "#8a8176", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: "#e9e0d4", backgroundColor: "#fffdf9" }}
                    labelFormatter={(label) => formatLongDate(String(label))}
                    formatter={(value) => [
                      metric === "revenue" ? formatCOP(Number(value)) : `${Number(value)} pedidos`,
                      metric === "revenue" ? "Ingresos" : "Pedidos",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey={metric}
                    stroke="#8c704c"
                    strokeWidth={2.5}
                    fill="url(#fashionhubRevenue)"
                    activeDot={{ r: 5, fill: "#8c704c" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0 overflow-hidden rounded-2xl border-[#ece3d7] shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg text-[#40372d]">Ventas por categoría</CardTitle>
          <p className="mt-1 text-sm text-slate-500">Ingresos y unidades de pedidos no cancelados.</p>
        </CardHeader>
        <CardContent className="min-w-0">
          {error ? (
            <p role="alert" className="py-16 text-center text-sm text-rose-700">{error}</p>
          ) : isLoading ? (
            <p className="py-16 text-center text-sm text-slate-500">Cargando categorías…</p>
          ) : analytics?.salesByCategory.length ? (
            <div style={{ height: categoryHeight }} className="w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.salesByCategory}
                  layout="vertical"
                  margin={{ top: 4, right: 22, bottom: 4, left: 4 }}
                >
                  <CartesianGrid stroke="#eee7dd" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={compactCOP}
                    tick={{ fill: "#8a8176", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={112}
                    tick={{ fill: "#594c3c", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CategoryTooltip />} cursor={{ fill: "#f7f3ed" }} />
                  <Bar dataKey="revenue" name="Ingresos" fill="#9b7b52" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-slate-500">Aún no hay ventas por categoría.</p>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

function CategoryTooltip({
  active,
  payload,
}: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null
  const value = payload[0]?.payload as CategorySales | undefined
  if (!value) return null

  return (
    <div className="rounded-xl border border-[#e9e0d4] bg-[#fffdf9] px-3 py-2 text-sm shadow-lg">
      <p className="font-medium text-[#40372d]">{value.category}</p>
      <p className="mt-1 text-[#725a3c]">{formatCOP(value.revenue)}</p>
      <p className="text-xs text-slate-500">{value.units} unidades vendidas</p>
    </div>
  )
}

function formatDay(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
  })
}

function formatLongDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}

function compactCOP(value: number) {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)} M`
  if (value >= 1_000) return `$${Math.round(value / 1_000)} mil`
  return `$${value}`
}
