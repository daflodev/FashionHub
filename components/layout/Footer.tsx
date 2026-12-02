"use client"

import Link from "next/link"
import { Gem, MapPin, MessageCircle, PackageCheck, ShieldCheck } from "lucide-react"
import { siteConfig } from "@/config/site"

const paymentMethods = ["Nequi", "DaviPlata", "PSE", "Tarjetas", "Contra Entrega"]

export function Footer() {
  return (
    <footer className="border-t border-[#e9e0d4] bg-[#f7f3ed] text-[#6f665b]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#3d342a]">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ece1d1] text-[#8c704c]">
                <Gem className="h-4 w-4" />
              </span>
              <span className="font-semibold tracking-[0.1em]">{siteConfig.name}</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#81786d]">
              {siteConfig.description}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#4c4032]">Enlaces rápidos</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link href="/productos" className="transition-colors hover:text-[#8c704c]">Catálogo</Link></li>
              <li><Link href="/arma-tu-set" className="transition-colors hover:text-[#8c704c]">Arma tu Set</Link></li>
              <li><Link href="/rastreo" className="transition-colors hover:text-[#8c704c]">Rastreo de pedido</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#4c4032]">Atención y envíos</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9b7b52]" />Envíos a toda Colombia</li>
              <li className="flex items-start gap-2"><PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9b7b52]" />Rastrea tu compra en línea</li>
              <li className="flex items-start gap-2"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9b7b52]" />Asesoría para elegir tu regalo</li>
            </ul>
            <p className="mt-4 text-xs leading-5 text-[#91877b]">Los tiempos y costos de envío se confirman al finalizar tu pedido.</p>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#4c4032]">
              <ShieldCheck className="h-4 w-4 text-[#8c704c]" /> Pagos confiables
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {paymentMethods.map((method) => (
                <span key={method} className="rounded-full border border-[#e5dacb] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#665847]">
                  {method}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-5 text-[#91877b]">Tu pedido se confirma con los detalles de pago y entrega disponibles para tu ciudad.</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#e2d8ca] pt-6 text-xs text-[#91877b] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.name}. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <Link href="/terms" className="hover:text-[#8c704c]">Términos</Link>
            <Link href="/privacy" className="hover:text-[#8c704c]">Privacidad</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
