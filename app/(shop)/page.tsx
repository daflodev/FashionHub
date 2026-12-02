"use client"

import Link from "next/link"
import { ArrowUpRight, Gem, ShieldCheck, Sparkles, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FeaturedProducts } from "@/components/product/FeaturedProducts"
import { FeaturedHeroCard } from "@/components/product/FeaturedHeroCard"
import { GiftFinderModal } from "@/components/shop/GiftFinderModal"
import { useCategories } from "@/hooks/useCategories"

export default function HomeVitrina() {
  const { data: categories } = useCategories()
  const collectionCategories = categories
    .flatMap((category) => [category, ...category.children])
    .slice(0, 4)
  const collections = collectionCategories.map((category) => ({
    title: category.name,
    description: category.description || "Piezas especiales seleccionadas para acompañar cada momento.",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?q=80&w=1400",
    href: `/productos?category=${encodeURIComponent(category.slug)}`,
    link: `Explorar ${category.name.toLocaleLowerCase()}`,
  }))

  return (
    <div className="bg-[#faf8f4] text-[#352f29]">
      <section className="relative overflow-hidden">
        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#eee5d7]/60 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-16">
          <div className="max-w-xl py-4">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e7d8c0] bg-white/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#96764b]">
              <Sparkles className="h-3.5 w-3.5" />
              Piezas para recordar
            </span>
            <h1 className="font-serif text-5xl leading-[1.08] tracking-tight text-[#3d342a] sm:text-6xl lg:text-7xl">
              La belleza está en los detalles.
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-[#766e64] sm:text-lg">
              Accesorios, joyería y regalos seleccionados para acompañarte todos los días.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/productos">
                <Button className="h-12 w-full rounded-full bg-[#8c704c] px-7 text-sm font-medium text-white shadow-sm transition hover:bg-[#725a3c] sm:w-auto">
                  Explorar colección
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href={collectionCategories[0] ? `/productos?category=${encodeURIComponent(collectionCategories[0].slug)}` : "/productos"}>
                <Button variant="outline" className="h-12 w-full rounded-full border-[#d9cbb8] bg-white/60 px-7 text-sm text-[#594c3c] hover:bg-[#f1e9dd] sm:w-auto">
                  {collectionCategories[0] ? `Ver ${collectionCategories[0].name}` : "Ver colección"}
                </Button>
              </Link>
              <GiftFinderModal triggerClassName="h-12 rounded-full border-[#d9cbb8] bg-white/60 px-6 text-sm text-[#594c3c] hover:bg-[#f1e9dd]" />
            </div>
            <div className="mt-10 flex items-center gap-3 text-sm text-[#81786d]">
              <div className="flex -space-x-2">
                <span className="h-8 w-8 rounded-full border-2 border-[#faf8f4] bg-[#ddc9aa]" />
                <span className="h-8 w-8 rounded-full border-2 border-[#faf8f4] bg-[#c4b5a2]" />
                <span className="h-8 w-8 rounded-full border-2 border-[#faf8f4] bg-[#e8d9c4]" />
              </div>
              <span>Detalles que hacen especial cada día</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[550px]">
            <div className="absolute -right-4 -top-4 h-full w-full rounded-[220px_220px_24px_24px] border border-[#dfcfb7] sm:-right-6 sm:-top-6" />
            <div
              role="img"
              aria-label="Accesorios dorados delicados sobre un fondo cálido"
              className="relative h-[360px] overflow-hidden rounded-[220px_220px_24px_24px] bg-[#e9dfd0] bg-cover bg-center shadow-[0_24px_60px_-32px_rgba(74,54,30,0.5)] sm:h-[440px] lg:h-[480px]"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1611652022419-a9419f74343d?q=80&w=1400')" }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#31291f]/35 via-transparent to-white/10" />
              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7">
                <FeaturedHeroCard />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#eee7dd] bg-white/70">
        <div className="mx-auto grid w-full max-w-[1440px] gap-5 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-10">
          <div className="flex items-center justify-center gap-3 text-sm text-[#6f665b] sm:justify-start">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4eee5] text-[#947750]"><Truck className="h-4 w-4" /></span>
            Envíos a toda Colombia
          </div>
          <div className="flex items-center justify-center gap-3 text-sm text-[#6f665b]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4eee5] text-[#947750]"><ShieldCheck className="h-4 w-4" /></span>
            Compra segura y confiable
          </div>
          <div className="flex items-center justify-center gap-3 text-sm text-[#6f665b] sm:justify-end">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4eee5] text-[#947750]"><Gem className="h-4 w-4" /></span>
            Piezas seleccionadas con cuidado
          </div>
        </div>
      </section>

      <FeaturedProducts />

      <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#a1845d]">Encuentra tu estilo</p>
            <h2 className="mt-2 font-serif text-3xl text-[#3d342a] sm:text-4xl">Una colección para cada momento</h2>
          </div>
          <Link href="/productos" className="hidden items-center gap-1 pb-1 text-sm font-medium text-[#8c704c] transition hover:text-[#59452d] sm:inline-flex">
            Ver todo <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 md:gap-7">
          {collections.map((collection) => (
            <Link
              key={collection.title}
              href={collection.href}
              className="group relative min-h-[350px] overflow-hidden rounded-[28px] bg-[#ddd1c0] sm:min-h-[430px]"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url('${collection.image}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#211b14]/75 via-[#211b14]/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-9">
                <h3 className="mt-2 font-serif text-3xl sm:text-4xl">{collection.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/85">{collection.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
                  {collection.link}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <Link href="/productos" className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-[#8c704c] sm:hidden">
          Ver toda la colección <ArrowUpRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  )
}
