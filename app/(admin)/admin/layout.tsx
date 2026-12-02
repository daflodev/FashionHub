"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, LogOut, Menu, Package, ShoppingCart, Tags, Store } from "lucide-react"
import { toast } from "sonner"
import { apiRequest } from "@/lib/api/client"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"

interface AdminUser {
  sub: string
  email: string
  name: string
  role: "ADMIN"
}

const navigation = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/admin/productos", label: "Productos", icon: Package, exact: false },
  { href: "/admin/categorias", label: "Categorías", icon: Tags, exact: false },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingCart, exact: false },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest<AdminUser>("/auth/me")
      .then((admin) => {
        if (active) setUser(admin)
      })
      .catch((error: unknown) => {
        if (active) {
          toast.error(error instanceof Error ? error.message : "No se pudo validar la sesión")
        }
      })
    return () => {
      active = false
    }
  }, [])

  const logout = async () => {
    setIsLoggingOut(true)
    try {
      await apiRequest<{ ok: boolean }>("/auth/logout", { method: "POST" })
      router.replace("/admin/login")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo cerrar sesión")
    } finally {
      setIsLoggingOut(false)
    }
  }

  const navLinks = navigation.map(({ href, label, icon: Icon, exact }) => {
    const active = exact ? pathname === href : pathname.startsWith(href)
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setMobileMenuOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          active
            ? "bg-slate-900 text-white"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <Icon className="h-4 w-4" />
        {label}
      </Link>
    )
  })

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f7f6f3] lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#e7e2da] bg-[#fffefa] lg:flex">
        <div className="border-b border-[#e7e2da] px-6 py-6">
          <Link href="/admin" className="flex items-center gap-3 font-semibold tracking-wide text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f0e7d9] text-[#8c704c]">F</span>
            <span>FashionHub <span className="block text-xs font-normal tracking-normal text-slate-500">Administración</span></span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-4">{navLinks}</nav>
        <SidebarFooter user={user} onLogout={logout} isLoggingOut={isLoggingOut} />
      </aside>

      <div className="border-b border-[#e7e2da] bg-[#fffefa] px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir navegación administrativa"
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/admin" className="font-semibold text-slate-900">FashionHub <span className="text-slate-500">Admin</span></Link>
          <button
            type="button"
            onClick={() => void logout()}
            disabled={isLoggingOut}
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      <main className="min-h-screen w-full min-w-0">{children}</main>
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="flex w-72 max-w-[85vw] flex-col border-r border-[#e7e2da] bg-[#fffefa] p-0">
          <SheetHeader className="border-b border-[#e7e2da] px-5 py-5 text-left">
            <SheetTitle className="font-serif text-xl text-slate-900">FashionHub Admin</SheetTitle>
            <SheetDescription>Administración de la tienda</SheetDescription>
          </SheetHeader>
          <nav className="flex-1 space-y-1 p-4">{navLinks}</nav>
          <SidebarFooter user={user} onLogout={logout} isLoggingOut={isLoggingOut} />
        </SheetContent>
      </Sheet>
    </div>
  )
}

function SidebarFooter({
  user,
  onLogout,
  isLoggingOut,
}: {
  user: AdminUser | null
  onLogout: () => void
  isLoggingOut: boolean
}) {
  return (
    <div className="border-t border-[#e7e2da] bg-[#fffefa] p-4">
      <p className="truncate text-sm font-semibold text-slate-900">{user?.name || "Administrador"}</p>
      <p className="truncate text-xs text-slate-500">{user?.email || "Cargando cuenta..."}</p>
      <Link
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center gap-2 rounded-md px-2 py-2 text-sm text-slate-600 hover:bg-slate-100"
      >
        <Store className="h-4 w-4" /> Abrir tienda
      </Link>
      <button
        type="button"
        onClick={() => void onLogout()}
        disabled={isLoggingOut}
        className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-50"
      >
        <LogOut className="h-4 w-4" />
        {isLoggingOut ? "Cerrando..." : "Cerrar sesión"}
      </button>
    </div>
  )
}
