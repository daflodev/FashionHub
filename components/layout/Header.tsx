"use client"

import Link from "next/link"
import { Gem, Menu, Search } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { siteConfig } from "@/config/site"
import { CartWidget } from "./CartWidget"
import { WishlistActions } from "@/components/wishlist/WishlistActions"
import { GiftFinderModal } from "@/components/shop/GiftFinderModal"
import { useCategories } from "@/hooks/useCategories"
import { SearchCommandModal } from "./SearchCommandModal"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { data: categories } = useCategories()
  const categoryLinks = categories.flatMap((category) => [category, ...category.children])

  return (
    <header className="sticky top-0 z-50 border-b border-[#eee7dd]/80 bg-[#fcfaf7]/90 text-[#3d342a] shadow-[0_4px_20px_-16px_rgba(60,45,25,0.3)] backdrop-blur-lg">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-3.5 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f0e7d9] text-[#8c704c]">
              <Gem className="h-4 w-4" />
            </span>
            <span className="text-lg font-semibold tracking-[0.08em] text-[#3d342a]">{siteConfig.name}</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-[#6f665b] lg:flex">
            <Link href="/productos" className="transition-colors hover:text-[#a1845d]">Colección</Link>
            <Link href="/arma-tu-set" className="transition-colors hover:text-[#a1845d]">Arma tu Set</Link>
            <GiftFinderModal compact triggerClassName="h-auto border-0 bg-transparent p-0 text-sm text-[#6f665b] shadow-none hover:bg-transparent hover:text-[#a1845d]" />
            <Link href="/rastreo" className="transition-colors hover:text-[#a1845d]">Rastrear pedido</Link>
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 w-52 justify-start rounded-full border-[#e8dfd3] bg-white/70 px-4 text-sm font-normal text-[#a39a8e] hover:bg-white lg:flex lg:w-60"
              aria-label="Buscar productos (Ctrl+K)"
            >
              <Search className="mr-2 h-4 w-4 text-slate-400" />
              Buscar productos…
              <kbd className="ml-auto hidden rounded border border-[#eee7dd] px-1.5 py-0.5 text-[10px] lg:inline">⌘K</kbd>
            </Button>
            <Link href="/rastreo" className="hidden text-sm font-medium text-[#594c3c] transition-colors hover:text-[#a1845d] lg:inline">
              Rastrear pedido
            </Link>
            <div className="hidden lg:block"><WishlistActions /></div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="lg:hidden"
              aria-label="Abrir menú de navegación"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <CartWidget />
          </div>
        </div>
      </div>
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-[min(88vw,360px)] max-w-none overflow-y-auto border-r border-[#e9e0d4] bg-[#fffdf9]">
          <SheetHeader className="pr-8 text-left">
            <SheetTitle className="font-serif text-2xl text-[#3d342a]">{siteConfig.name}</SheetTitle>
            <SheetDescription>{siteConfig.description}</SheetDescription>
          </SheetHeader>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setMobileMenuOpen(false)
              setSearchOpen(true)
            }}
            className="mt-6 w-full justify-start border-[#e8dfd3] bg-white text-[#594c3c]"
          >
            <Search className="mr-2 h-4 w-4" />
            Buscar productos…
          </Button>
          <nav className="mt-6 space-y-1">
            <MobileMenuLink href="/productos" onClick={() => setMobileMenuOpen(false)}>Colección completa</MobileMenuLink>
            {categoryLinks.map((category) => (
              <MobileMenuLink
                key={category.id}
                href={`/productos?category=${encodeURIComponent(category.slug)}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {category.name}
              </MobileMenuLink>
            ))}
            <MobileMenuLink href="/arma-tu-set" onClick={() => setMobileMenuOpen(false)}>Arma tu Set</MobileMenuLink>
            <MobileMenuLink href="/rastreo" onClick={() => setMobileMenuOpen(false)}>Rastrear pedido</MobileMenuLink>
          </nav>
          <div className="mt-5 border-t border-[#eee7dd] pt-4">
            <GiftFinderModal
              onTriggerClick={() => setMobileMenuOpen(false)}
              triggerClassName="w-full justify-start rounded-lg border-[#e8dfd3] bg-white text-[#594c3c]"
            />
          </div>
          <div className="mt-4"><WishlistActions /></div>
        </SheetContent>
      </Sheet>
      <SearchCommandModal open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  )
}

function MobileMenuLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block rounded-lg px-3 py-3 text-sm font-medium text-[#594c3c] transition-colors hover:bg-[#f8f2e9] hover:text-[#8c704c]"
    >
      {children}
    </Link>
  )
}
