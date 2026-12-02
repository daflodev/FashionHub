"use client"

import { useEffect, useMemo, useState } from "react"
import { SafeImage } from "@/components/ui/SafeImage"
import { Gift, LoaderCircle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatCOP } from "@/lib/currency"
import { productsService } from "@/lib/api/services"
import type { MappedProduct, MappedVariant } from "@/lib/api/mappers"
import { useCartStore } from "@/store/useCartStore"
import { toast } from "sonner"

type Recipient = "ella" | "el" | "infantil" | "unisex"
type Style = "minimalista" | "clasico" | "llamativo"
type Budget = "hasta-70000" | "70000-150000" | "mas-150000"

const recipientOptions: { value: Recipient; label: string; detail: string }[] = [
  { value: "ella", label: "Ella", detail: "Detalles delicados y especiales" },
  { value: "el", label: "Él", detail: "Accesorios con personalidad" },
  { value: "infantil", label: "Infantil", detail: "Piezas para los más pequeños" },
  { value: "unisex", label: "Unisex", detail: "Un regalo para cualquier estilo" },
]

const styleOptions: { value: Style; label: string; detail: string }[] = [
  { value: "minimalista", label: "Minimalista", detail: "Líneas limpias y sencillas" },
  { value: "clasico", label: "Clásico", detail: "Elegante, atemporal y versátil" },
  { value: "llamativo", label: "Llamativo", detail: "Piezas que se hacen notar" },
]

const budgetOptions: { value: Budget; label: string }[] = [
  { value: "hasta-70000", label: "Hasta $70.000" },
  { value: "70000-150000", label: "$70.000 - $150.000" },
  { value: "mas-150000", label: "Más de $150.000" },
]

function availableVariant(product: MappedProduct, budget?: Budget): MappedVariant | undefined {
  return product.variants
    .filter((variant) => variant.isActive && variant.stock > 0 && (!budget || fitsBudget(variant.price, budget)))
    .sort((left, right) => left.price - right.price)[0]
}

function fitsBudget(price: number, budget: Budget) {
  if (budget === "hasta-70000") return price <= 70_000
  if (budget === "70000-150000") return price >= 70_000 && price <= 150_000
  return price > 150_000
}

function styleScore(product: MappedProduct, style: Style) {
  const content = `${product.name} ${product.description} ${product.material} ${product.category}`.toLocaleLowerCase()
  const keywords: Record<Style, string[]> = {
    minimalista: ["minimal", "sencill", "plata", "delicad", "básic"],
    clasico: ["clásic", "elegant", "reloj", "cuero", "tradicional"],
    llamativo: ["llamativ", "dorado", "color", "set", "oversize", "bordad"],
  }
  return keywords[style].reduce((score, keyword) => score + Number(content.includes(keyword)), 0)
}

interface GiftFinderModalProps {
  triggerClassName?: string
  compact?: boolean
  onTriggerClick?: () => void
}

export function GiftFinderModal({ triggerClassName, compact = false, onTriggerClick }: GiftFinderModalProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [recipient, setRecipient] = useState<Recipient | null>(null)
  const [style, setStyle] = useState<Style | null>(null)
  const [budget, setBudget] = useState<Budget | null>(null)
  const [products, setProducts] = useState<MappedProduct[]>([])
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    if (!open || hasLoaded) return

    const controller = new AbortController()
    setIsLoading(true)
    setError("")
    productsService.getProducts({ limit: 50 }, controller.signal)
      .then(({ data }) => {
        setProducts(data)
        setHasLoaded(true)
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return
        setError(caught instanceof Error ? caught.message : "No se pudo cargar el catálogo.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [hasLoaded, open])

  const recommendations = useMemo(() => {
    if (!recipient || !style || !budget) return []
    return products
      .map((product) => ({ product, variant: availableVariant(product, budget) }))
      .filter((entry): entry is { product: MappedProduct; variant: MappedVariant } => Boolean(entry.variant))
      .filter(({ product }) => {
        const audienceMatch = recipient === "unisex"
          ? product.audience === "UNISEX"
          : recipient === "ella"
            ? product.audience === "MUJER" || product.audience === "UNISEX"
            : recipient === "el"
              ? product.audience === "HOMBRE" || product.audience === "UNISEX"
              : product.audience === "NINOS"
        return audienceMatch
      })
      .sort((left, right) =>
        styleScore(right.product, style) - styleScore(left.product, style) ||
        left.variant.price - right.variant.price,
      )
      .slice(0, 3)
  }, [budget, products, recipient, style])

  const reset = () => {
    setStep(0)
    setRecipient(null)
    setStyle(null)
    setBudget(null)
  }

  const addRecommendation = (product: MappedProduct, variant: MappedVariant) => {
    addItem({
      variantId: variant.id,
      productId: product.id,
      categoryId: product.categoryId,
      isActive: variant.isActive,
      slug: product.slug,
      name: product.name,
      sku: variant.sku,
      color: variant.color ?? "",
      size: variant.size ?? "",
      unitPrice: variant.price,
      stock: variant.stock,
      imageUrl: variant.images[0] ?? product.images[0] ?? "",
      quantity: 1,
    })
    toast.success(`${product.name} se añadió al carrito`)
  }

  const openFinder = () => {
    reset()
    onTriggerClick?.()
    setOpen(true)
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={openFinder}
        className={triggerClassName}
        aria-label={compact ? "¿Buscas un regalo?" : undefined}
      >
        <Gift className={compact ? "h-4 w-4" : "mr-2 h-4 w-4"} />
        <span className={compact ? "hidden sm:inline" : undefined}>¿Buscas un regalo?</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[95vw] max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-serif text-2xl text-[#3d342a]">
              <Sparkles className="h-5 w-5 text-[#a8865c]" />
              Encuentra el regalo ideal
            </DialogTitle>
            <DialogDescription>
              Cuéntanos un poco y buscaremos piezas reales disponibles en la tienda.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 flex gap-2" aria-label={`Paso ${Math.min(step + 1, 3)} de 3`}>
            {[0, 1, 2].map((item) => (
              <span key={item} className={`h-1.5 flex-1 rounded-full ${step >= item ? "bg-[#8c704c]" : "bg-[#eee7dd]"}`} />
            ))}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Cargando catálogo...
            </div>
          ) : error ? (
            <p role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}</p>
          ) : step === 0 ? (
            <div className="space-y-4 py-2">
              <h3 className="font-medium text-[#40372d]">1. ¿Para quién es?</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {recipientOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRecipient(option.value)}
                    className={`rounded-xl border p-4 text-left transition ${recipient === option.value ? "border-[#8c704c] bg-[#f8f2e9]" : "border-[#e8dfd3] hover:border-[#b49a74]"}`}
                  >
                    <span className="block font-medium text-[#40372d]">{option.label}</span>
                    <span className="mt-1 block text-xs text-slate-500">{option.detail}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : step === 1 ? (
            <div className="space-y-4 py-2">
              <h3 className="font-medium text-[#40372d]">2. ¿Qué estilo prefieres?</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {styleOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setStyle(option.value)}
                    className={`rounded-xl border p-4 text-left transition ${style === option.value ? "border-[#8c704c] bg-[#f8f2e9]" : "border-[#e8dfd3] hover:border-[#b49a74]"}`}
                  >
                    <span className="block font-medium text-[#40372d]">{option.label}</span>
                    <span className="mt-1 block text-xs text-slate-500">{option.detail}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : step === 2 ? (
            <div className="space-y-4 py-2">
              <h3 className="font-medium text-[#40372d]">3. ¿Cuál es tu presupuesto?</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {budgetOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setBudget(option.value)}
                    className={`rounded-xl border p-4 text-center text-sm font-medium transition ${budget === option.value ? "border-[#8c704c] bg-[#f8f2e9] text-[#59452d]" : "border-[#e8dfd3] text-[#594c3c] hover:border-[#b49a74]"}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <div>
                <h3 className="font-medium text-[#40372d]">Nuestras recomendaciones</h3>
                <p className="mt-1 text-sm text-slate-500">Productos disponibles que coinciden con tus preferencias.</p>
              </div>
              {recommendations.length ? (
                <div className="space-y-3">
                  {recommendations.map(({ product, variant }) => (
                    <article key={product.id} className="flex items-center gap-3 rounded-xl border border-[#eee7dd] p-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f0e7d9]">
                        {product.images[0] && <SafeImage src={product.images[0]} alt={product.name} fallbackLabel={product.name} fill unoptimized className="object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#40372d]">{product.name}</p>
                        <p className="text-sm text-[#725a3c]">{formatCOP(variant.price)}</p>
                      </div>
                      <Button type="button" size="sm" onClick={() => addRecommendation(product, variant)} className="bg-[#8c704c] text-white hover:bg-[#725a3c]">
                        Añadir
                      </Button>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-[#f8f2e9] p-4 text-sm text-[#594c3c]">
                  No encontramos productos disponibles con esa combinación. Prueba otro presupuesto o destinatario.
                </p>
              )}
            </div>
          )}

          {!isLoading && !error && (
            <div className="mt-2 flex justify-between gap-3">
              <Button type="button" variant="outline" onClick={() => step === 0 ? setOpen(false) : setStep((current) => current - 1)}>
                {step === 0 ? "Cerrar" : "Anterior"}
              </Button>
              {step < 3 ? (
                <Button
                  type="button"
                  disabled={step === 0 ? !recipient : step === 1 ? !style : !budget}
                  onClick={() => setStep((current) => current + 1)}
                  className="bg-[#8c704c] text-white hover:bg-[#725a3c]"
                >
                  {step === 2 ? "Ver recomendaciones" : "Continuar"}
                </Button>
              ) : (
                <Button type="button" variant="outline" onClick={reset}>Empezar de nuevo</Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
