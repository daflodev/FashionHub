"use client"

import Link from "next/link"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ShopError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#faf8f4] px-4 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3e8df] text-[#a34c3b]">
        <AlertCircle className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-serif text-3xl text-[#3d342a]">No pudimos cargar esta página</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
        Ocurrió un problema temporal al consultar la tienda. Intenta de nuevo o vuelve al catálogo.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset} className="rounded-full bg-[#3d342a] hover:bg-[#594c3c]">
          <RefreshCw className="mr-2 h-4 w-4" /> Intentar de nuevo
        </Button>
        <Button asChild variant="outline" className="rounded-full border-[#e8dfd3]">
          <Link href="/productos">Volver al catálogo</Link>
        </Button>
      </div>
    </main>
  )
}
