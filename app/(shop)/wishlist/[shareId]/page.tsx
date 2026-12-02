import { notFound } from "next/navigation"
import { ArrowUpRight, Gift } from "lucide-react"
import { ProductCard } from "@/components/product/ProductCard"
import { Button } from "@/components/ui/button"
import { apiRequest, HttpApiError } from "@/lib/api/client"
import { mapProduct, type MappedProduct } from "@/lib/api/mappers"
import type { ProductDto } from "@/lib/api/types"

interface SharedWishlistDto {
  shareId: string
  title: string
  products: ProductDto[]
}

export default async function SharedWishlistPage({
  params,
}: {
  params: Promise<{ shareId: string }>
}) {
  const { shareId } = await params
  let wishlist: SharedWishlistDto
  try {
    wishlist = await apiRequest<SharedWishlistDto>(
      `/wishlists/${encodeURIComponent(shareId)}`,
    )
  } catch (error) {
    if (error instanceof HttpApiError && error.statusCode === 404) notFound()
    throw error
  }

  const products: MappedProduct[] = wishlist.products.map(mapProduct)
  const shareUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/wishlist/${encodeURIComponent(shareId)}`
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Una lista de regalos de FashionHub: ${shareUrl}`)}`

  return (
    <div className="min-h-screen bg-[#faf8f4] px-4 py-12">
      <header className="mx-auto mb-10 flex max-w-[1320px] flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">
            <Gift className="h-4 w-4" /> Una indirecta especial
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#3d342a]">{wishlist.title}</h1>
          <p className="mt-2 text-sm text-slate-600">Elige el detalle perfecto para esta ocasión.</p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Compartir por WhatsApp <ArrowUpRight className="h-4 w-4" />
          </a>
        </Button>
      </header>
      <main className="mx-auto max-w-[1320px]">
        {products.length === 0 ? (
          <p className="rounded-xl border bg-white p-8 text-center text-slate-600">
            Los productos de esta wishlist ya no están disponibles.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </main>
    </div>
  )
}
