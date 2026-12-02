import { Suspense } from "react"

import { CatalogSkeleton } from "@/components/product/CatalagSkeleton";
import { CatalogGrid } from "@/components/product/CatalogGrid";

export default function ProductosPage() {
  return (
    <div className="min-h-screen bg-[#faf8f4]">
      <header className="border-b border-[#eee7dd] bg-[#fcfaf7] py-8">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          {/* AQUÍ ES DONDE LO COLOCAMOS */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">Encuentra tu estilo</p>
              <h1 className="mt-1 font-serif text-3xl text-[#3d342a] sm:text-4xl">Nuestra colección</h1>
              <p className="mt-2 text-sm text-[#81786d]">Piezas especiales para acompañar cada momento.</p>
            </div>
          </div>
        </div>
      </header>
      
      <main className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
        <Suspense fallback={<div className="space-y-7"><div className="h-36 animate-pulse rounded-2xl bg-[#eee7dd]" /><CatalogSkeleton /></div>}>
          <CatalogGrid />
        </Suspense>
      </main>
    </div>
  )
}