"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Star, Heart, ShoppingCart, Truck, Shield, Minus, Plus, ChevronRight, Gem } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useCartStore } from "@/store/useCartStore"
import { toast } from "sonner"
import { formatCOP } from "@/lib/currency"
import { useProductDetail } from "@/hooks/useProductDetail"
import type { MappedProduct } from "@/lib/api/mappers"
import { CART_PRICING } from "@/store/useCartStore"
import { SafeImage } from "@/components/ui/SafeImage"
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed"
import { reviewsService } from "@/lib/api/services"
import type { ReviewDto } from "@/lib/api/types"

interface ProductClientProps {
  product: MappedProduct
}

export function ProductClient({ product: initialProduct }: ProductClientProps) {
  const { data } = useProductDetail(initialProduct.slug, initialProduct)
  const detail = data ?? initialProduct
  const product = detail
  const measurementGuide = getMeasurementGuide(product.category, product.categorySlug)
  const recentProducts = useRecentlyViewed({
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.images[0] ?? "",
    category: product.category,
  })
  // Estados interactivos
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState(detail.colors[0]?.name || "")
  const [selectedSize, setSelectedSize] = useState(detail.sizes[0] || "")
  const [quantity, setQuantity] = useState(1)
  const [reviews, setReviews] = useState<ReviewDto[]>([])
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [reviewsError, setReviewsError] = useState("")
  const [reviewFormOpen, setReviewFormOpen] = useState(false)
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewForm, setReviewForm] = useState({
    orderCode: "",
    contact: "",
    authorName: "",
    rating: "5",
    comment: "",
  })
  const addItem = useCartStore((state) => state.addItem)
  const availableVariants = detail.variants.filter((variant) => variant.isActive && variant.stock > 0)
  const availableColors = [...new Set(availableVariants.map((variant) => variant.color).filter(Boolean))]
  const availableSizes = [...new Set(availableVariants.map((variant) => variant.size).filter(Boolean))]
  const selectedVariant = availableVariants.find((variant) =>
    (!selectedColor || variant.color === selectedColor) &&
    (!selectedSize || variant.size === selectedSize)
  ) ?? availableVariants[0]
  const selectedPrice = selectedVariant?.price ?? detail.price
  const selectedStock = selectedVariant?.stock ?? 0
  const selectedImages = selectedVariant?.images.length
    ? selectedVariant.images
    : detail.images

  useEffect(() => {
    const controller = new AbortController()
    setReviewsLoading(true)
    setReviewsError("")
    reviewsService.getProductReviews(product.id, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return
        setReviews(response.data)
        setAverageRating(response.averageRating)
        setTotalReviews(response.totalReviews)
      })
      .catch((caught) => {
        if (controller.signal.aborted) return
        setReviewsError(caught instanceof Error ? caught.message : "No se pudieron cargar las opiniones")
      })
      .finally(() => {
        if (!controller.signal.aborted) setReviewsLoading(false)
      })
    return () => controller.abort()
  }, [product.id])

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setReviewSubmitting(true)
    try {
      const created = await reviewsService.createProductReview(product.id, {
        orderCode: reviewForm.orderCode.trim(),
        contact: reviewForm.contact.trim(),
        authorName: reviewForm.authorName.trim(),
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment.trim(),
      })
      setReviews((current) => [created, ...current])
      setAverageRating((current) =>
        Math.round(((current * totalReviews + created.rating) / (totalReviews + 1)) * 10) / 10,
      )
      setTotalReviews((current) => current + 1)
      setReviewForm({ orderCode: "", contact: "", authorName: "", rating: "5", comment: "" })
      setReviewFormOpen(false)
      toast.success("Gracias por compartir tu opinión verificada")
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo enviar la reseña")
    } finally {
      setReviewSubmitting(false)
    }
  }

  useEffect(() => {
    setQuantity((current) => Math.max(1, Math.min(current, selectedStock)))
    setSelectedImage(0)
  }, [selectedStock])

  useEffect(() => {
    if (!availableColors.includes(selectedColor)) setSelectedColor(availableColors[0] ?? "")
    if (!availableSizes.includes(selectedSize)) setSelectedSize(availableSizes[0] ?? "")
  }, [availableColors.join("|"), availableSizes.join("|"), selectedColor, selectedSize])

  const chooseColor = (color: string) => {
    const colorVariants = availableVariants.filter((variant) => variant.color === color)
    setSelectedColor(color)
    if (!colorVariants.some((variant) => variant.size === selectedSize)) {
      setSelectedSize(colorVariants[0]?.size ?? "")
    }
  }

  const chooseSize = (size: string) => {
    const sizeVariants = availableVariants.filter((variant) => variant.size === size)
    setSelectedSize(size)
    if (!sizeVariants.some((variant) => variant.color === selectedColor)) {
      setSelectedColor(sizeVariants[0]?.color ?? "")
    }
  }

  const handleAddToCart = () => {
  if (!selectedVariant) return

  addItem({
    variantId: selectedVariant.id,
    productId: detail.id,
    categoryId: detail.categoryId,
    isActive: selectedVariant.isActive,
    slug: detail.slug,
    name: detail.name,
    sku: selectedVariant.sku,
    unitPrice: selectedVariant.price,
    stock: selectedVariant.stock,
    imageUrl: selectedImages[0] ?? "",
    quantity,
    color: selectedVariant.color,
    size: selectedVariant.size,
  })
  toast.success("¡Producto añadido!", {
    description: `${product.name} ha sido agregado a tu carrito.`,
    action: {
      label: "Ver carrito",
      onClick: () => window.location.href = '/cart'
    },
  })
}

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#faf8f4] pb-16 font-sans">
      
      <div className="border-b border-[#eee7dd] bg-[#fcfaf7] py-4">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <nav className="flex items-center text-sm text-slate-500">
            <Link href="/" className="hover:text-slate-900 transition-colors">Inicio</Link>
            <ChevronRight className="h-4 w-4 mx-2 text-slate-300" />
            <Link href={`/productos?categoria=${product.categorySlug}`} className="hover:text-slate-900 transition-colors">
              {product.category}
            </Link>
            <ChevronRight className="h-4 w-4 mx-2 text-slate-300" />
            <span className="text-slate-900 font-medium truncate">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="mx-auto mt-8 w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="overflow-hidden rounded-2xl border border-[#ece3d7] bg-white shadow-sm">
          <div className="grid grid-cols-1 gap-0 lg:grid-cols-12">
            
            <div className="flex flex-col-reverse gap-4 border-b border-[#eee7dd] bg-[#f7f3ed] p-4 sm:p-6 lg:col-span-7 lg:flex-row lg:border-b-0 lg:border-r lg:p-8">
              <div className="flex w-full flex-shrink-0 gap-3 overflow-x-auto pb-2 lg:w-20 lg:flex-col lg:overflow-visible lg:pb-0">
                {selectedImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-16 h-16 md:w-full md:h-24 rounded-md overflow-hidden border-2 transition-all flex-shrink-0 ${
                      selectedImage === idx ? "border-slate-900" : "border-transparent hover:border-slate-300"
                    }`}
                  >
                    <SafeImage src={img} alt={`Miniatura ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
              
              <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#eee7dd] bg-white md:aspect-auto md:h-[600px]">
                {selectedImages.length > 0 ? (
                  <SafeImage
                    src={selectedImages[selectedImage] ?? selectedImages[0]}
                    alt={product.name}
                    fallbackLabel={product.name}
                    fill
                    unoptimized
                    className="object-cover mix-blend-multiply"
                    priority
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#fffaf2] via-[#eee3d2] to-[#d8c6aa] px-8 text-center">
                    <Gem className="h-14 w-14 text-[#8c704c]" />
                    <p className="mt-5 font-serif text-2xl text-[#594c3c]">{product.name}</p>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#7d694e]">FashionHub · Selección especial</p>
                  </div>
                )}
                {product.originalPrice && product.originalPrice > selectedPrice && (
                  <Badge className="absolute top-4 left-4 bg-slate-900 text-white border-0 px-3 py-1">
                    Ahorras {formatCOP(product.originalPrice - selectedPrice)}
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex flex-col p-5 sm:p-6 lg:col-span-5 lg:p-10">
              <div className="mb-6">
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                  {product.name}
                </h1>
                
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < Math.floor(averageRating || product.rating) ? "text-slate-900 fill-slate-900" : "text-slate-200"}`} />
                    ))}
                    <span className="text-sm font-medium text-slate-600 ml-2">
                      {totalReviews > 0 ? `${averageRating} (${totalReviews} reseñas verificadas)` : "Sin reseñas verificadas"}
                    </span>
                  </div>
                  <span className="text-slate-300">|</span>
                  <span className={`text-sm font-medium ${selectedStock > 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {selectedStock > 0 ? `En Stock (${selectedStock})` : "Agotado"}
                  </span>
                </div>

                <div className="flex items-baseline space-x-3">
                  <span className="text-3xl font-bold text-slate-900">{formatCOP(selectedPrice)}</span>
                  {product.originalPrice && product.originalPrice > selectedPrice && (
                    <span className="text-lg text-slate-400 line-through">{formatCOP(product.originalPrice)}</span>
                  )}
                </div>
              </div>

              <p className="text-slate-600 mb-8 leading-relaxed">
                {product.description}
              </p>
              {product.style && (
                <p className="mb-6 inline-flex w-fit rounded-full border border-[#e8dfd3] bg-[#faf8f4] px-3 py-1 text-xs font-medium text-[#725a3c]">
                  Estilo: {product.style}
                </p>
              )}

              <Separator className="mb-6 bg-slate-200" />

              <div className="space-y-6 mb-8">
                {availableColors.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-semibold text-slate-900">Color: <span className="text-slate-500 font-normal">{selectedColor}</span></span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => chooseColor(color)}
                          className={`rounded-full border px-4 py-2 text-sm transition-all ${
                            selectedColor === color ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-700 hover:border-slate-400"
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {availableSizes.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-semibold text-slate-900">Talla: {selectedSize}</span>
                      {measurementGuide && (
                        <a href="#guia-proporciones" className="text-xs text-slate-500 underline hover:text-slate-900">Guía de medidas</a>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => chooseSize(size)}
                          className={`px-5 py-2.5 border rounded-md text-sm font-medium transition-colors ${
                            selectedSize === size 
                              ? "border-slate-900 bg-slate-900 text-white" 
                              : "border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-sm font-semibold text-slate-900 block mb-3">Cantidad</span>
                  <div className="flex items-center w-32 border border-slate-200 rounded-md bg-white">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input 
                      type="number" 
                      value={quantity} 
                      readOnly 
                      className="w-full text-center font-medium text-slate-900 outline-none"
                    />
                    <button 
                      onClick={() => setQuantity(Math.min(selectedStock, quantity + 1))}
                      className="px-3 py-2 text-slate-500 hover:text-slate-900 transition-colors"
                      disabled={quantity >= selectedStock}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-8 flex flex-col gap-3 sm:flex-row">
                <Button 
                  onClick={handleAddToCart}
                  className="h-12 min-h-11 flex-1 bg-[#8c704c] text-base font-semibold text-white hover:bg-[#725a3c]"
                  disabled={selectedStock === 0}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Agregar al Carrito
                </Button>
                <Button variant="outline" className="h-12 min-h-11 w-full flex-shrink-0 p-0 flex items-center justify-center border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-red-600 sm:w-12">
                  <Heart className="h-5 w-5" />
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-8 mt-auto">
                <div className="flex items-start space-x-3">
                  <Truck className="h-5 w-5 text-slate-400 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">Envío Gratuito</h4>
                    <p className="text-xs text-slate-500">En pedidos desde {formatCOP(CART_PRICING.freeShippingThreshold)}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-slate-400 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">Garantía Segura</h4>
                    <p className="text-xs text-slate-500">Respaldado por la marca</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {product.specs.length > 0 && (
          <section className="mt-8 rounded-2xl border border-[#ece3d7] bg-white p-6 shadow-sm md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">Ficha del producto</p>
            <h2 className="mt-2 font-serif text-2xl text-[#3d342a]">Especificaciones técnicas</h2>
            <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-[#eee7dd] bg-[#eee7dd] sm:grid-cols-2 lg:grid-cols-3">
              {product.specs.map((spec, index) => (
                <div key={`${spec.label}-${index}`} className="bg-white px-4 py-3">
                  <dt className="text-xs text-slate-500">{spec.label}</dt>
                  <dd className="mt-1 text-sm font-medium text-[#40372d]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {measurementGuide && (
          <section id="guia-proporciones" className="mt-8 rounded-2xl border border-[#ece3d7] bg-white p-6 shadow-sm md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">Guía de medidas</p>
            {measurementGuide === "jewelry" ? (
              <>
                <h2 className="mt-2 font-serif text-2xl text-[#3d342a]">Largos y proporciones</h2>
                <div className="mt-5 grid gap-6 md:grid-cols-2">
                  <div className="rounded-xl bg-[#faf8f4] p-4">
                    <h3 className="font-medium text-[#40372d]">Largos de cadena</h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {[40, 45, 50, 60].map((length) => (
                        <span key={length} className="rounded-full border border-[#e8dfd3] bg-white px-4 py-2 text-sm text-[#594c3c]">{length} cm</span>
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-5 text-slate-500">El largo puede variar ligeramente según el diseño y la caída deseada.</p>
                  </div>
                  <div className="rounded-xl bg-[#faf8f4] p-4">
                    <h3 className="font-medium text-[#40372d]">Referencia de anillos</h3>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      {[
                        ["US 5", "49 mm"],
                        ["US 6", "52 mm"],
                        ["US 7", "54 mm"],
                        ["US 8", "57 mm"],
                      ].map(([size, circumference]) => (
                        <p key={size} className="flex justify-between rounded-md bg-white px-3 py-2 text-slate-600"><span>{size}</span><span>{circumference} contorno</span></p>
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-5 text-slate-500">Guía aproximada: mide el contorno del dedo y confirma la talla antes de comprar.</p>
                  </div>
                </div>
              </>
            ) : measurementGuide === "apparel" ? (
              <>
                <h2 className="mt-2 font-serif text-2xl text-[#3d342a]">Medidas orientativas de ropa (cm)</h2>
                <div className="mt-5 overflow-x-auto rounded-lg border">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-[#faf8f4] text-xs uppercase text-slate-500">
                      <tr>{["Talla", "Pecho", "Cintura", "Cadera", "Largo"].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}</tr>
                    </thead>
                    <tbody>
                      {[
                        ["S", "88–94", "70–76", "92–98", "64"],
                        ["M", "95–101", "77–83", "99–105", "66"],
                        ["L", "102–108", "84–90", "106–112", "68"],
                      ].map((row) => (
                        <tr key={row[0]} className="border-t text-slate-600">{row.map((value, index) => <td key={`${row[0]}-${index}`} className="px-4 py-3">{value}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">Las medidas son referenciales y pueden cambiar según el corte y el producto. Revisa las características específicas de esta prenda.</p>
              </>
            ) : (
              <>
                <h2 className="mt-2 font-serif text-2xl text-[#3d342a]">Calibre de gafas (mm)</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <MeasurementCard label="Ancho del lente" value="52 mm" width="70%" />
                  <MeasurementCard label="Puente" value="18 mm" width="34%" />
                  <MeasurementCard label="Largo de varilla" value="140 mm" width="86%" />
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">Medidas de referencia para comparar con una montura que te quede cómoda.</p>
              </>
            )}
          </section>
        )}

        <section className="mt-8 rounded-2xl border border-[#ece3d7] bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">Experiencias reales</p>
              <h2 className="mt-2 font-serif text-2xl text-[#3d342a]">Opiniones de Clientes Verificados</h2>
              <div className="mt-3 flex items-center gap-2">
                <span className="flex items-center" aria-label={`Promedio ${averageRating} de 5 estrellas`}>
                  {[...Array(5)].map((_, index) => (
                    <Star
                      key={index}
                      className={`h-4 w-4 ${index < Math.round(averageRating) ? "fill-[#b49362] text-[#b49362]" : "text-[#e7dfd4]"}`}
                    />
                  ))}
                </span>
                <span className="text-sm font-medium text-[#594c3c]">
                  {totalReviews ? `${averageRating} de 5 · ${totalReviews} opiniones` : "Aún no hay opiniones"}
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              aria-expanded={reviewFormOpen}
              onClick={() => setReviewFormOpen((open) => !open)}
              className="shrink-0 border-[#e8dfd3] text-[#594c3c]"
            >
              {reviewFormOpen ? "Cerrar formulario" : "Escribir una reseña"}
            </Button>
          </div>

          {reviewFormOpen && (
            <form onSubmit={submitReview} className="mt-6 grid gap-4 rounded-xl bg-[#faf8f4] p-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium text-[#40372d]">
                Código de orden
                <input
                  required
                  maxLength={80}
                  value={reviewForm.orderCode}
                  onChange={(event) => setReviewForm((form) => ({ ...form, orderCode: event.target.value }))}
                  placeholder="FH-..."
                  className="h-10 w-full rounded-md border border-[#e8dfd3] bg-white px-3 font-normal"
                />
              </label>
              <label className="space-y-1 text-sm font-medium text-[#40372d]">
                Correo usado en la compra
                <input
                  required
                  type="email"
                  maxLength={254}
                  value={reviewForm.contact}
                  onChange={(event) => setReviewForm((form) => ({ ...form, contact: event.target.value }))}
                  placeholder="correo@ejemplo.com"
                  className="h-10 w-full rounded-md border border-[#e8dfd3] bg-white px-3 font-normal"
                />
              </label>
              <label className="space-y-1 text-sm font-medium text-[#40372d]">
                Nombre para mostrar
                <input
                  required
                  maxLength={100}
                  value={reviewForm.authorName}
                  onChange={(event) => setReviewForm((form) => ({ ...form, authorName: event.target.value }))}
                  placeholder="Tu nombre"
                  className="h-10 w-full rounded-md border border-[#e8dfd3] bg-white px-3 font-normal"
                />
              </label>
              <label className="space-y-1 text-sm font-medium text-[#40372d]">
                Calificación
                <select
                  value={reviewForm.rating}
                  onChange={(event) => setReviewForm((form) => ({ ...form, rating: event.target.value }))}
                  className="h-10 w-full rounded-md border border-[#e8dfd3] bg-white px-3 font-normal"
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>{rating} {rating === 1 ? "estrella" : "estrellas"}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-sm font-medium text-[#40372d] sm:col-span-2">
                Tu opinión
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={4}
                  value={reviewForm.comment}
                  onChange={(event) => setReviewForm((form) => ({ ...form, comment: event.target.value }))}
                  placeholder="Cuéntanos cómo fue tu experiencia con este producto…"
                  className="w-full rounded-md border border-[#e8dfd3] bg-white px-3 py-2 font-normal"
                />
              </label>
              <p className="text-xs leading-5 text-slate-500 sm:col-span-2">
                Solo se publican opiniones de pedidos entregados que incluyan este producto.
              </p>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={reviewSubmitting} className="bg-[#8c704c] text-white hover:bg-[#725a3c]">
                  {reviewSubmitting ? "Enviando…" : "Enviar reseña"}
                </Button>
              </div>
            </form>
          )}

          <div aria-live="polite" className="mt-6">
            {reviewsLoading ? (
              <p className="text-sm text-slate-500">Cargando opiniones…</p>
            ) : reviewsError ? (
              <p role="alert" className="text-sm text-rose-700">{reviewsError}</p>
            ) : reviews.length > 0 ? (
              <div className="divide-y divide-[#eee7dd]">
                {reviews.map((review) => (
                  <article key={review.id} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="font-medium text-[#40372d]">{review.authorName}</h3>
                      {review.isVerified && (
                        <Badge className="border-0 bg-emerald-50 text-emerald-800 hover:bg-emerald-50">
                          Compra verificada
                        </Badge>
                      )}
                      <time className="ml-auto text-xs text-slate-500" dateTime={review.createdAt}>
                        {new Date(review.createdAt).toLocaleDateString("es-CO")}
                      </time>
                    </div>
                    <div className="mt-2 flex" aria-label={`${review.rating} de 5 estrellas`}>
                      {[...Array(5)].map((_, index) => (
                        <Star
                          key={index}
                          className={`h-3.5 w-3.5 ${index < review.rating ? "fill-[#b49362] text-[#b49362]" : "text-[#e7dfd4]"}`}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{review.comment}</p>
                  </article>
                ))}
              </div>
            ) : !reviewsError ? (
              <p className="text-sm text-slate-500">Sé la primera persona en compartir una opinión tras recibir tu pedido.</p>
            ) : null}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-[#ece3d7] bg-white p-6 shadow-sm md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">Compra con confianza</p>
          <h2 className="mt-2 font-serif text-2xl text-[#3d342a]">Detalles para comprar con tranquilidad</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <CareCard title="Envío" text={`Envío gratis desde ${formatCOP(CART_PRICING.freeShippingThreshold)}; el costo estándar es ${formatCOP(CART_PRICING.shippingCost)}.`} />
            <CareCard title="Cambios y garantía" text="Conserva el empaque y contacta a nuestro equipo para recibir acompañamiento con tu compra." />
            <CareCard title="Cuidados" text="Guarda cada pieza seca y protegida para conservar su acabado por más tiempo." />
          </div>
        </section>

        {recentProducts.length > 0 && (
          <section className="mt-8 rounded-2xl border border-[#ece3d7] bg-white p-6 shadow-sm md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">Tu recorrido</p>
            <h2 className="mt-2 font-serif text-2xl text-[#3d342a]">Vistos recientemente</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {recentProducts.map((recentProduct) => (
                <Link
                  key={recentProduct.id}
                  href={`/productos/${recentProduct.slug}`}
                  className="group min-w-0 overflow-hidden rounded-xl border border-[#eee7dd] bg-white transition-colors hover:border-[#c9b18f]"
                >
                  <div className="relative aspect-[4/3] bg-[#f7f3ed]">
                    <SafeImage
                      src={recentProduct.image}
                      alt={recentProduct.name}
                      fallbackLabel={recentProduct.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <p className="truncate text-[11px] text-slate-500">{recentProduct.category}</p>
                    <h3 className="mt-1 line-clamp-2 min-h-9 text-sm font-medium text-[#40372d] group-hover:text-[#8c704c]">
                      {recentProduct.name}
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-[#594c3c]">{formatCOP(recentProduct.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function getMeasurementGuide(category: string, slug: string): "jewelry" | "apparel" | "eyewear" | null {
  const normalized = `${category} ${slug}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
  if (/joyeria|anillo|cadena|collar|arete|pulsera/.test(normalized)) return "jewelry"
  if (/gafa|optica|montura|lente/.test(normalized)) return "eyewear"
  if (/ropa|sueter|buzo|pantalon|jogger|camiseta|camisa/.test(normalized)) return "apparel"
  return null
}

function MeasurementCard({ label, value, width }: { label: string; value: string; width: string }) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="text-sm font-medium text-[#40372d]">{label}</p>
      <div className="mt-3 h-2 rounded-full bg-[#e8dfd3]">
        <div className="h-full rounded-full bg-[#9a7a4f]" style={{ width }} />
      </div>
      <p className="mt-2 text-sm text-slate-600">{value}</p>
    </div>
  )
}

function CareCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl bg-[#faf8f4] p-4">
      <p className="font-medium text-[#40372d]">{title}</p>
      <p className="mt-1 text-sm leading-5 text-slate-600">{text}</p>
    </div>
  )
}