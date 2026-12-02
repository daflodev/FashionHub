"use client"

import { useState } from "react"
import Link from "next/link"
import { Heart, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { apiRequest } from "@/lib/api/client"
import { useWishlistStore } from "@/store/useWishlistStore"

interface SharedWishlistResponse {
  shareId: string
}

export function WishlistActions() {
  const productIds = useWishlistStore((state) => state.productIds)
  const [shareUrl, setShareUrl] = useState("")
  const [error, setError] = useState("")
  const [isSharing, setIsSharing] = useState(false)

  const createShareLink = async () => {
    setIsSharing(true)
    setError("")
    try {
      const result = await apiRequest<SharedWishlistResponse>("/wishlists", {
        method: "POST",
        body: JSON.stringify({ title: "Mi lista FashionHub", productIds }),
      })
      setShareUrl(`${window.location.origin}/wishlist/${result.shareId}`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo compartir la lista")
    } finally {
      setIsSharing(false)
    }
  }

  const whatsappUrl = shareUrl
    ? `https://wa.me/?text=${encodeURIComponent(`Mira mi lista de deseos en FashionHub: ${shareUrl}`)}`
    : ""

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={createShareLink}
        disabled={productIds.length === 0 || isSharing}
        aria-label="Crear enlace para compartir mi wishlist"
        className="text-[#594c3c]"
      >
        <Heart className="h-4 w-4" />
        <span className="hidden sm:inline">Mi wishlist</span>
        {productIds.length > 0 && <span>({productIds.length})</span>}
        <Share2 className="h-4 w-4" />
      </Button>
      {shareUrl && (
        <div className="absolute right-4 top-full z-50 mt-2 flex items-center gap-2 rounded-lg border bg-white p-3 text-xs shadow-lg">
          <a className="max-w-48 truncate text-[#725a3c] underline" href={shareUrl}>
            Ver lista compartida
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap font-medium text-emerald-700"
          >
            Enviar por WhatsApp
          </a>
        </div>
      )}
      {error && <span role="alert" className="max-w-40 text-xs text-rose-600">{error}</span>}
    </div>
  )
}
