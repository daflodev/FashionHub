import Link from "next/link"
import { ArrowLeft, Gem } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ShopNotFound() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#faf8f4] px-5 py-16">
      <div className="max-w-xl text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#e7d8c0] bg-white text-[#8c704c]">
          <Gem className="h-7 w-7" />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#a1845d]">FashionHub · Selección especial</p>
        <h1 className="mt-3 font-serif text-4xl text-[#3d342a] sm:text-5xl">Esta pieza ya no está aquí</h1>
        <p className="mx-auto mt-4 max-w-md leading-7 text-[#766e64]">
          Puede que el enlace haya cambiado. Vuelve a la colección para descubrir otros detalles especiales.
        </p>
        <Button asChild className="mt-7 rounded-full bg-[#8c704c] px-6 text-white hover:bg-[#725a3c]">
          <Link href="/productos"><ArrowLeft className="mr-2 h-4 w-4" />Volver al catálogo</Link>
        </Button>
      </div>
    </main>
  )
}
