"use client"

import { FormEvent, useCallback, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { ImagePlus, LoaderCircle, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { apiRequest, cleanQueryParams } from "@/lib/api/client"
import { formatCOP } from "@/lib/currency"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { PaginationControls } from "@/components/ui/PaginationControls"
import { SafeImage } from "@/components/ui/SafeImage"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"

interface ProductImage {
  id: string
  url: string
  alt: string | null
  position: number
  isMain: boolean
}

interface ProductVariant {
  id: string
  sku: string
  size: string
  color: string | null
  price: string | number
  stock: number
  isActive: boolean
}

interface ProductSpec {
  label: string
  value: string
}

interface AdminProduct {
  id: string
  name: string
  slug: string
  description: string
  basePrice: string | number
  style: string | null
  specs: ProductSpec[] | null
  isFeatured: boolean
  isActive: boolean
  categoryId: string
  category: { id: string; name: string; slug: string }
  images: ProductImage[]
  variants: ProductVariant[]
}

interface Category {
  id: string
  name: string
  isActive: boolean
}

interface ProductPageResponse {
  data: AdminProduct[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

interface CategoryPageResponse {
  data: Category[]
}

interface DraftVariant {
  sku: string
  size: string
  color: string
  price: string
  stock: string
}

const blankVariant = (): DraftVariant => ({
  sku: "",
  size: "Única",
  color: "",
  price: "",
  stock: "0",
})

const specTemplates: Record<"jewelry" | "apparel" | "eyewear", ProductSpec[]> = {
  jewelry: [
    { label: "Material", value: "" },
    { label: "Ley", value: "" },
    { label: "Quilates", value: "" },
    { label: "Peso", value: "" },
  ],
  apparel: [
    { label: "Composición", value: "" },
    { label: "Corte", value: "" },
    { label: "Gramaje", value: "" },
    { label: "Medidas", value: "" },
  ],
  eyewear: [
    { label: "Protección UV", value: "UV400" },
    { label: "Material de montura", value: "" },
    { label: "Calibre", value: "" },
    { label: "Polarizado", value: "" },
  ],
}

const fieldClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm"

export default function AdminProductsPage() {
  const searchParams = useSearchParams()
  const queryProductId = searchParams.get("productId")
  const openedQueryId = useRef("")
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [activeFilter, setActiveFilter] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AdminProduct | null>(null)
  const [pendingProductAction, setPendingProductAction] = useState<{ product: AdminProduct; activate: boolean } | null>(null)
  const [pendingVariantDelete, setPendingVariantDelete] = useState<ProductVariant | null>(null)
  const [isConfirmingMutation, setIsConfirmingMutation] = useState(false)

  const loadProducts = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      const query = cleanQueryParams({
        page,
        limit,
        search: search.trim(),
        categoryId,
        isActive: activeFilter,
      })
      const result = await apiRequest<ProductPageResponse>(`/products/admin?${query}`)
      const lastPage = Math.max(1, result.meta.totalPages)
      if (page > lastPage) {
        setPage(lastPage)
        return
      }
      setProducts(result.data)
      setTotal(result.meta.total)
      setTotalPages(lastPage)
      setEditing((current) =>
        current ? result.data.find((product) => product.id === current.id) ?? current : current,
      )
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "No se pudieron cargar los productos"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }, [activeFilter, categoryId, limit, page, search])

  const loadCategories = useCallback(async () => {
    try {
      const result = await apiRequest<CategoryPageResponse>("/categories/admin?limit=50")
      setCategories(result.data)
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudieron cargar las categorías")
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void loadProducts(), 250)
    return () => window.clearTimeout(timer)
  }, [loadProducts])

  useEffect(() => {
    void loadCategories()
  }, [loadCategories])

  useEffect(() => {
    if (!queryProductId || openedQueryId.current === queryProductId || isLoading) return
    const product = products.find((item) => item.id === queryProductId)
    if (product) {
      openedQueryId.current = queryProductId
      setEditing(product)
      setDialogOpen(true)
      return
    }
    openedQueryId.current = queryProductId
    const query = cleanQueryParams({ page: 1, limit: 1, search: queryProductId })
    void apiRequest<ProductPageResponse>(`/products/admin?${query}`)
      .then((result) => {
        const matchedProduct = result.data.find((item) => item.id === queryProductId)
        if (!matchedProduct) {
          toast.error("No se encontró el producto solicitado")
          return
        }
        setEditing(matchedProduct)
        setDialogOpen(true)
      })
      .catch((caught: unknown) => {
        toast.error(caught instanceof Error ? caught.message : "No se pudo cargar el producto solicitado")
      })
  }, [isLoading, products, queryProductId])

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (product: AdminProduct) => {
    setEditing(product)
    setDialogOpen(true)
  }

  const setSearchFilter = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const setCategoryFilter = (value: string) => {
    setCategoryId(value)
    setPage(1)
  }

  const setActiveStatusFilter = (value: string) => {
    setActiveFilter(value)
    setPage(1)
  }

  const confirmProductAction = async () => {
    if (!pendingProductAction) return
    const { product, activate } = pendingProductAction
    setIsConfirmingMutation(true)
    try {
      if (!activate) {
        await apiRequest(`/products/${encodeURIComponent(product.id)}`, { method: "DELETE" })
        toast.success("Producto archivado")
      } else {
        await apiRequest(`/products/${encodeURIComponent(product.id)}`, {
          method: "PATCH",
          body: JSON.stringify({ isActive: true }),
        })
        toast.success("Producto activado")
      }
      setPendingProductAction(null)
      await loadProducts()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo actualizar el producto")
      throw caught
    } finally {
      setIsConfirmingMutation(false)
    }
  }

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)
    const form = new FormData(event.currentTarget)
    const imageUrls = String(form.get("imageUrls") ?? "")
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(Boolean)

    try {
      const body = {
        name: String(form.get("name") ?? "").trim(),
        slug: String(form.get("slug") ?? "").trim(),
        description: String(form.get("description") ?? "").trim(),
        categoryId: String(form.get("categoryId") ?? ""),
        basePrice: Number(form.get("basePrice")),
        style: String(form.get("style") ?? "").trim() || null,
        specs: parseProductSpecs(form.get("specs")),
        isFeatured: form.get("isFeatured") === "on",
        isActive: form.get("isActive") === "on",
      }
      const draftVariants = editing ? [] : getDraftVariants(event.currentTarget)
      if (editing) {
        await apiRequest(`/products/${encodeURIComponent(editing.id)}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        })
        toast.success("Producto actualizado")
        setDialogOpen(false)
      } else {
        await apiRequest<AdminProduct>("/products", {
          method: "POST",
          body: JSON.stringify({
            ...body,
            audience: "UNISEX",
            material: "OTRO",
            variants: draftVariants,
            images: imageUrls.map((url, position) => ({
              url,
              alt: body.name,
              position,
              isMain: position === 0,
            })),
          }),
        })
        toast.success("Producto creado")
        setDialogOpen(false)
      }
      await loadProducts()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo guardar el producto")
    } finally {
      setIsSaving(false)
    }
  }

  const addImage = async (product: AdminProduct, url: string) => {
    await apiRequest(`/products/${encodeURIComponent(product.id)}/images`, {
      method: "POST",
      body: JSON.stringify({
        url,
        alt: product.name,
        position: product.images.length,
        isMain: product.images.length === 0,
      }),
    })
    await loadProducts()
  }

  const deleteImage = async (image: ProductImage) => {
    try {
      await apiRequest(`/products/images/${encodeURIComponent(image.id)}`, { method: "DELETE" })
      toast.success("Imagen eliminada")
      await loadProducts()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo eliminar la imagen")
    }
  }

  const addVariant = async (product: AdminProduct, variant: DraftVariant) => {
    try {
      await apiRequest(`/products/${encodeURIComponent(product.id)}/variants`, {
        method: "POST",
        body: JSON.stringify({
          sku: variant.sku.trim(),
          size: variant.size.trim(),
          color: variant.color.trim() || null,
          price: Number(variant.price),
          stock: Number(variant.stock),
        }),
      })
      toast.success("Variante agregada")
      await loadProducts()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo agregar la variante")
    }
  }

  const saveVariant = async (variant: ProductVariant, data: DraftVariant) => {
    try {
      await apiRequest(`/products/variants/${encodeURIComponent(variant.id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          sku: data.sku.trim(),
          size: data.size.trim(),
          color: data.color.trim() || null,
          price: Number(data.price),
          stock: Number(data.stock),
        }),
      })
      toast.success("Variante actualizada")
      await loadProducts()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo actualizar la variante")
    }
  }

  const toggleVariant = async (variant: ProductVariant) => {
    if (variant.isActive) {
      setPendingVariantDelete(variant)
      return
    }
    try {
      await apiRequest(`/products/variants/${encodeURIComponent(variant.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: true }),
      })
      toast.success("Variante activada")
      await loadProducts()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo actualizar la variante")
    }
  }

  const confirmDeleteVariant = async () => {
    if (!pendingVariantDelete) return
    setIsConfirmingMutation(true)
    try {
      await apiRequest(`/products/variants/${encodeURIComponent(pendingVariantDelete.id)}`, { method: "DELETE" })
      toast.success("Variante eliminada o archivada si tiene pedidos asociados")
      setPendingVariantDelete(null)
      await loadProducts()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo eliminar la variante")
      throw caught
    } finally {
      setIsConfirmingMutation(false)
    }
  }

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-slate-200 bg-white px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Productos</h1>
            <p className="mt-1 text-sm text-slate-500">Productos, imágenes, variantes y stock.</p>
          </div>
          <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Nuevo producto</Button>
        </div>
      </header>

      <main className="w-full space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="grid gap-3 p-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input value={search} onChange={(event) => setSearchFilter(event.target.value)} className="pl-9" placeholder="Buscar por nombre o slug" />
            </div>
            <select className={fieldClass} value={categoryId} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="">Todas las categorías</option>
              {categories.filter((category) => category.isActive).map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <select className={fieldClass} value={activeFilter} onChange={(event) => setActiveStatusFilter(event.target.value)}>
              <option value="">Activos y archivados</option>
              <option value="true">Solo activos</option>
              <option value="false">Solo archivados</option>
            </select>
          </CardContent>
        </Card>

        {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <Card>
          <CardHeader><CardTitle>Catálogo ({total})</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Precio base</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Variantes</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <p className="font-medium text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500">{product.slug}</p>
                    </TableCell>
                    <TableCell>{product.category?.name ?? "—"}</TableCell>
                    <TableCell>{formatCOP(Number(product.basePrice))}</TableCell>
                    <TableCell>{product.variants.reduce((total, variant) => total + variant.stock, 0)}</TableCell>
                    <TableCell>{product.variants.length}</TableCell>
                    <TableCell>
                      <Badge variant={product.isActive ? "default" : "secondary"}>
                        {product.isActive ? "Activo" : "Archivado"}
                      </Badge>
                      {product.isFeatured && <Badge className="ml-1" variant="outline">Destacado</Badge>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(product)}>
                          <Pencil className="mr-1 h-3.5 w-3.5" /> Editar
                        </Button>
                        <Button
                          variant={product.isActive ? "destructive" : "secondary"}
                          size="sm"
                          onClick={() => setPendingProductAction({ product, activate: !product.isActive })}
                        >
                          {product.isActive ? "Archivar" : "Activar"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {isLoading && <TableRow><TableCell colSpan={7} className="py-10 text-center text-slate-500"><LoaderCircle className="mr-2 inline h-4 w-4 animate-spin" />Cargando...</TableCell></TableRow>}
                {!isLoading && products.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-slate-500">No hay productos para estos filtros.</TableCell></TableRow>}
              </TableBody>
            </Table>
            </div>
          </CardContent>
          <PaginationControls
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            itemLabel="productos"
            onPageChange={setPage}
            onLimitChange={(value) => { setLimit(value); setPage(1) }}
          />
        </Card>
      </main>

      <ProductDialog
        key={editing?.id ?? "new-product"}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editing}
        categories={categories.filter((category) => category.isActive || category.id === editing?.categoryId)}
        saving={isSaving}
        onSubmit={saveProduct}
        onAddImage={addImage}
        onDeleteImage={deleteImage}
        onAddVariant={addVariant}
        onSaveVariant={saveVariant}
        onToggleVariant={toggleVariant}
      />
      <ConfirmDialog
        open={Boolean(pendingProductAction)}
        onOpenChange={(open) => { if (!open && !isConfirmingMutation) setPendingProductAction(null) }}
        title={pendingProductAction?.activate ? "Activar producto" : "Archivar producto"}
        description={pendingProductAction?.activate
          ? `Se reactivará “${pendingProductAction.product.name}”, conservando el estado individual de sus variantes.`
          : `“${pendingProductAction?.product.name}” dejará de estar disponible en la tienda. Sus pedidos previos se conservarán.`}
        confirmLabel={pendingProductAction?.activate ? "Activar" : "Archivar"}
        cancelLabel="Cancelar"
        variant={pendingProductAction?.activate ? "default" : "destructive"}
        isLoading={isConfirmingMutation}
        onConfirm={confirmProductAction}
      />
      <ConfirmDialog
        open={Boolean(pendingVariantDelete)}
        onOpenChange={(open) => { if (!open && !isConfirmingMutation) setPendingVariantDelete(null) }}
        title="Eliminar variante"
        description={pendingVariantDelete
          ? `La variante ${pendingVariantDelete.sku} se eliminará si no tiene pedidos asociados; de lo contrario quedará archivada.`
          : ""}
        confirmLabel="Eliminar variante"
        cancelLabel="Cancelar"
        variant="destructive"
        isLoading={isConfirmingMutation}
        onConfirm={confirmDeleteVariant}
      />
    </div>
  )
}

function ProductDialog({
  open,
  onOpenChange,
  product,
  categories,
  saving,
  onSubmit,
  onAddImage,
  onDeleteImage,
  onAddVariant,
  onSaveVariant,
  onToggleVariant,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: AdminProduct | null
  categories: Category[]
  saving: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onAddImage: (product: AdminProduct, url: string) => Promise<void>
  onDeleteImage: (image: ProductImage) => Promise<void>
  onAddVariant: (product: AdminProduct, variant: DraftVariant) => Promise<void>
  onSaveVariant: (variant: ProductVariant, data: DraftVariant) => Promise<void>
  onToggleVariant: (variant: ProductVariant) => Promise<void>
}) {
  const [name, setName] = useState(product?.name ?? "")
  const [slug, setSlug] = useState(product?.slug ?? "")
  const [slugEdited, setSlugEdited] = useState(Boolean(product))
  const [selectedCategoryId, setSelectedCategoryId] = useState(product?.categoryId ?? "")
  const [imageUrl, setImageUrl] = useState("")
  const [imageUrls, setImageUrls] = useState("")
  const [imagePreview, setImagePreview] = useState("")
  const [uploadingImage, setUploadingImage] = useState(false)
  const [newVariant, setNewVariant] = useState<DraftVariant>(blankVariant())
  const [style, setStyle] = useState(product?.style ?? "")
  const [specs, setSpecs] = useState<ProductSpec[]>(product?.specs ?? [])
  const [addingVariant, setAddingVariant] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(product?.name ?? "")
    setSlug(product?.slug ?? "")
    setSlugEdited(Boolean(product))
    setSelectedCategoryId(product?.categoryId ?? "")
    setImageUrl("")
    setImageUrls("")
    setImagePreview("")
    setNewVariant(blankVariant())
    setStyle(product?.style ?? "")
    setSpecs(product?.specs ?? [])
  }, [open, product])

  useEffect(() => {
    if (!imagePreview) return
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const uploadImage = async (file: File) => {
    const acceptedTypes = ["image/jpeg", "image/png", "image/webp"]
    if (!acceptedTypes.includes(file.type)) {
      toast.error("Selecciona una imagen JPEG, PNG o WebP")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen no puede superar 5 MB")
      return
    }

    setImagePreview(URL.createObjectURL(file))
    setUploadingImage(true)
    const formData = new FormData()
    formData.append("file", file)
    try {
      const uploaded = await apiRequest<{ url: string }>("/products/upload", {
        method: "POST",
        body: formData,
      })
      if (!uploaded.url) throw new Error("El servidor no devolvió la URL de la imagen")
      if (product) {
        await onAddImage(product, uploaded.url)
      } else {
        setImageUrls((current) => [...current.split(/\r?\n/).filter(Boolean), uploaded.url].join("\n"))
      }
      toast.success(product ? "Imagen subida y asociada al producto" : "Imagen subida correctamente")
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo subir la imagen")
    } finally {
      setUploadingImage(false)
    }
  }

  const uploadControl = (
    <div className="flex flex-wrap items-center gap-3">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#e8dfd3] bg-white px-3 py-2 text-sm font-medium text-[#594c3c] hover:bg-[#faf8f4]">
        <ImagePlus className="h-4 w-4" />
        {uploadingImage ? "Subiendo imagen..." : "Subir imagen"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={uploadingImage}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void uploadImage(file)
            event.currentTarget.value = ""
          }}
        />
      </label>
      <span className="text-xs text-slate-500">JPEG, PNG o WebP · máximo 5 MB</span>
      {imagePreview && (
        <div className="relative h-16 w-16 overflow-hidden rounded-lg border bg-[#f0e7d9]">
          <SafeImage src={imagePreview} alt="Vista previa de la imagen seleccionada" fill unoptimized className="object-cover" />
          {uploadingImage && <div className="absolute inset-0 flex items-center justify-center bg-black/40"><LoaderCircle className="h-5 w-5 animate-spin text-white" /></div>}
        </div>
      )}
    </div>
  )

  const addImageClick = async () => {
    if (!product || !imageUrl.trim()) return
    try {
      await onAddImage(product, imageUrl.trim())
      setImageUrl("")
      toast.success("Imagen agregada")
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo agregar la imagen")
    }
  }

  const submitVariant = async () => {
    if (!product) return
    if (
      !newVariant.sku.trim() ||
      !newVariant.size.trim() ||
      !newVariant.price.trim() ||
      !newVariant.stock.trim() ||
      !Number.isFinite(Number(newVariant.price)) ||
      Number(newVariant.price) < 0 ||
      !Number.isInteger(Number(newVariant.stock)) ||
      Number(newVariant.stock) < 0
    ) {
      toast.error("Completa SKU, talla, precio y un stock válido")
      return
    }
    setAddingVariant(true)
    await onAddVariant(product, newVariant)
    setNewVariant(blankVariant())
    setAddingVariant(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Editar producto" : "Crear producto"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={(event) => void onSubmit(event)} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nombre">
              <Input
                name="name"
                required
                maxLength={200}
                value={name}
                onChange={(event) => {
                  const value = event.target.value
                  setName(value)
                  if (!slugEdited) setSlug(slugify(value))
                }}
              />
            </Field>
            <Field label="Slug">
              <Input
                name="slug"
                required
                maxLength={220}
                value={slug}
                onChange={(event) => {
                  setSlugEdited(true)
                  setSlug(slugify(event.target.value))
                }}
              />
            </Field>
            <Field label="Categoría">
              <select
                name="categoryId"
                className={fieldClass}
                value={selectedCategoryId}
                onChange={(event) => setSelectedCategoryId(event.target.value)}
                required
              >
                <option value="" disabled>Selecciona una categoría</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </Field>
            <Field label="Estilo (opcional)">
              <select
                name="style"
                className={fieldClass}
                value={style}
                onChange={(event) => setStyle(event.target.value)}
              >
                <option value="">Sin estilo</option>
                <option value="Casual">Casual</option>
                <option value="Moderna">Moderna</option>
                <option value="Elegante">Elegante</option>
                <option value="Deportiva">Deportiva</option>
              </select>
            </Field>
            <Field label="Precio base (COP)">
              <Input name="basePrice" type="number" min="0.01" step="0.01" defaultValue={product ? Number(product.basePrice) : ""} required />
            </Field>
            <Field label="Descripción">
              <Textarea name="description" rows={3} defaultValue={product?.description ?? ""} required />
            </Field>
            <div className="flex flex-col justify-center gap-4 rounded-lg border p-4">
              <SwitchField name="isFeatured" label="Destacado" defaultChecked={product?.isFeatured ?? false} />
              <SwitchField name="isActive" label="Activo" defaultChecked={product?.isActive ?? true} />
            </div>
          </div>

          <section className="space-y-3 rounded-lg border p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Características técnicas</h3>
                <p className="text-xs text-slate-500">Agrega datos concretos como material, ley, composición o medidas.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => setSpecs(specTemplates.jewelry)}>Plantilla Joya Oro/Plata</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setSpecs(specTemplates.apparel)}>Plantilla Ropa</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setSpecs(specTemplates.eyewear)}>Plantilla Gafas</Button>
              </div>
            </div>
            <input type="hidden" name="specs" value={JSON.stringify(specs)} />
            {specs.length === 0 && (
              <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-500">No hay características técnicas agregadas.</p>
            )}
            {specs.map((spec, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                <Input
                  aria-label={`Etiqueta de característica ${index + 1}`}
                  placeholder="Etiqueta (ej. Material)"
                  value={spec.label}
                  onChange={(event) => setSpecs((current) => current.map((item, currentIndex) =>
                    currentIndex === index ? { ...item, label: event.target.value } : item,
                  ))}
                />
                <Input
                  aria-label={`Valor de característica ${index + 1}`}
                  placeholder="Valor (ej. Oro macizo 18K)"
                  value={spec.value}
                  onChange={(event) => setSpecs((current) => current.map((item, currentIndex) =>
                    currentIndex === index ? { ...item, value: event.target.value } : item,
                  ))}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={`Quitar característica ${spec.label || index + 1}`}
                  onClick={() => setSpecs((current) => current.filter((_, currentIndex) => currentIndex !== index))}
                >
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              </div>
            ))}
            <Button type="button" size="sm" variant="outline" onClick={() => setSpecs((current) => [...current, { label: "", value: "" }])}>
              <Plus className="mr-1 h-4 w-4" /> Añadir característica
            </Button>
          </section>

          {!product && (
            <section className="space-y-3 rounded-lg border p-4">
              <h3 className="font-semibold text-slate-900">Imágenes iniciales</h3>
              <p className="text-xs text-slate-500">Sube imágenes o agrega URLs externas, una por línea.</p>
              {uploadControl}
              <Textarea
                name="imageUrls"
                rows={3}
                value={imageUrls}
                onChange={(event) => setImageUrls(event.target.value)}
                placeholder="https://..."
              />
            </section>
          )}

          {product && (
            <section className="space-y-4 rounded-lg border p-4">
              <div>
                <h3 className="font-semibold text-slate-900">Imágenes</h3>
                <p className="text-xs text-slate-500">Agrega o elimina las imágenes del producto.</p>
              </div>
              {uploadControl}
              <div className="flex gap-2">
                <Input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} type="url" placeholder="https://..." />
                <Button type="button" variant="outline" onClick={() => void addImageClick()} disabled={!imageUrl.trim()}>
                  <ImagePlus className="mr-2 h-4 w-4" /> Agregar
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {product.images.map((image) => (
                  <div key={image.id} className="flex min-w-0 items-center gap-2 rounded-md border p-2">
                    <SafeImage src={image.url} alt={image.alt || product.name} fallbackLabel={product.name} width={48} height={48} className="h-12 w-12 rounded object-cover" />
                    <span className="min-w-0 flex-1 truncate text-xs text-slate-600">{image.url}</span>
                    <Button type="button" size="icon" variant="ghost" aria-label="Eliminar imagen" onClick={() => void onDeleteImage(image)}>
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!product && (
            <InitialVariants key={`${open}-new`} />
          )}

          {product && (
            <section className="space-y-4 rounded-lg border p-4">
              <div>
                <h3 className="font-semibold text-slate-900">Variantes e inventario</h3>
                <p className="text-xs text-slate-500">Edita SKU, talla, color, precio y stock.</p>
              </div>
              <div className="space-y-3">
                {product.variants.map((variant) => (
                  <VariantEditor
                    key={variant.id}
                    variant={variant}
                    onSave={onSaveVariant}
                    onToggle={onToggleVariant}
                  />
                ))}
              </div>
              <div className="grid gap-2 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3">
                <Input aria-label="SKU nuevo" placeholder="SKU" value={newVariant.sku} onChange={(event) => setNewVariant({ ...newVariant, sku: event.target.value })} required />
                <Input aria-label="Talla nueva" placeholder="Talla" value={newVariant.size} onChange={(event) => setNewVariant({ ...newVariant, size: event.target.value })} required />
                <Input aria-label="Color nuevo" placeholder="Color" value={newVariant.color} onChange={(event) => setNewVariant({ ...newVariant, color: event.target.value })} />
                <Input aria-label="Precio nuevo" type="number" min="0" step="0.01" placeholder="Precio" value={newVariant.price} onChange={(event) => setNewVariant({ ...newVariant, price: event.target.value })} required />
                <Input aria-label="Stock nuevo" type="number" min="0" step="1" placeholder="Stock" value={newVariant.stock} onChange={(event) => setNewVariant({ ...newVariant, stock: event.target.value })} required />
                <Button type="button" disabled={addingVariant} onClick={() => void submitVariant()}>
                  <Plus className="mr-1 h-4 w-4" />Agregar
                </Button>
              </div>
            </section>
          )}

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? "Guardando..." : product ? "Guardar cambios" : "Crear producto"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function InitialVariants() {
  const [variants, setVariants] = useState<DraftVariant[]>([])
  return (
    <section className="space-y-3 rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">Variantes iniciales</h3>
          <p className="text-xs text-slate-500">Puedes agregarlas ahora o desde la edición del producto.</p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => setVariants([...variants, blankVariant()])}>
          <Plus className="mr-1 h-4 w-4" /> Añadir variante
        </Button>
      </div>
      {variants.map((variant, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-5">
          {(["sku", "size", "color", "price", "stock"] as const).map((key) => (
            <Input
              key={key}
              aria-label={key}
              placeholder={{ sku: "SKU", size: "Talla", color: "Color", price: "Precio", stock: "Stock" }[key]}
              type={key === "price" || key === "stock" ? "number" : "text"}
              min={key === "price" || key === "stock" ? "0" : undefined}
              step={key === "price" ? "0.01" : key === "stock" ? "1" : undefined}
              required={key !== "color"}
              value={variant[key]}
              onChange={(event) => setVariants(variants.map((item, current) =>
                current === index ? { ...item, [key]: event.target.value } : item,
              ))}
            />
          ))}
          <input type="hidden" name="initialVariants" value={JSON.stringify(variants)} />
          <Button type="button" variant="ghost" size="icon" aria-label="Quitar variante" onClick={() => setVariants(variants.filter((_, current) => current !== index))}>
            <Trash2 className="h-4 w-4 text-rose-600" />
          </Button>
        </div>
      ))}
    </section>
  )
}

function VariantEditor({
  variant,
  onSave,
  onToggle,
}: {
  variant: ProductVariant
  onSave: (variant: ProductVariant, data: DraftVariant) => Promise<void>
  onToggle: (variant: ProductVariant) => Promise<void>
}) {
  const [draft, setDraft] = useState<DraftVariant>({
    sku: variant.sku,
    size: variant.size,
    color: variant.color ?? "",
    price: String(variant.price),
    stock: String(variant.stock),
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setDraft({
      sku: variant.sku,
      size: variant.size,
      color: variant.color ?? "",
      price: String(variant.price),
      stock: String(variant.stock),
    })
  }, [variant])

  const update = (key: keyof DraftVariant, value: string) => setDraft((current) => ({ ...current, [key]: value }))
  const save = async () => {
    if (
      !draft.sku.trim() ||
      !draft.size.trim() ||
      !draft.price.trim() ||
      !draft.stock.trim() ||
      !Number.isFinite(Number(draft.price)) ||
      Number(draft.price) < 0 ||
      !Number.isInteger(Number(draft.stock)) ||
      Number(draft.stock) < 0
    ) {
      toast.error("Completa SKU, talla, precio y un stock válido")
      return
    }
    setSaving(true)
    await onSave(variant, draft)
    setSaving(false)
  }

  return (
    <div className={`grid min-w-0 grid-cols-2 gap-2 rounded-md border p-3 sm:grid-cols-3 lg:grid-cols-4 ${variant.isActive ? "" : "opacity-60"}`}>
      <Input aria-label="SKU" value={draft.sku} onChange={(event) => update("sku", event.target.value)} required />
      <Input aria-label="Talla" value={draft.size} onChange={(event) => update("size", event.target.value)} required />
      <Input aria-label="Color" value={draft.color} onChange={(event) => update("color", event.target.value)} />
      <Input aria-label="Precio" type="number" min="0" step="0.01" value={draft.price} onChange={(event) => update("price", event.target.value)} required />
      <Input aria-label="Stock" type="number" min="0" step="1" value={draft.stock} onChange={(event) => update("stock", event.target.value)} required />
      <Button type="button" size="sm" disabled={saving} onClick={() => void save()}>{saving ? "..." : "Guardar"}</Button>
      <Button type="button" size="sm" variant={variant.isActive ? "destructive" : "outline"} onClick={() => void onToggle(variant)}>
        {variant.isActive ? "Eliminar" : "Activar"}
      </Button>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>
}

function SwitchField({
  name,
  label,
  defaultChecked,
}: {
  name: string
  label: string
  defaultChecked: boolean
}) {
  const [checked, setChecked] = useState(defaultChecked)
  useEffect(() => setChecked(defaultChecked), [defaultChecked])
  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={name}>{label}</Label>
      <input type="hidden" name={name} value={checked ? "on" : ""} />
      <Switch id={name} checked={checked} onCheckedChange={setChecked} />
    </div>
  )
}

function getDraftVariants(form: HTMLFormElement): Array<{
  sku: string
  size: string
  color?: string
  price: number
  stock: number
}> {
  const value = new FormData(form).get("initialVariants")
  if (typeof value !== "string" || !value) return []
  try {
    const variants = JSON.parse(value) as DraftVariant[]
    return variants
      .filter((variant) => variant.sku.trim() && variant.size.trim())
      .map((variant) => ({
        sku: variant.sku.trim(),
        size: variant.size.trim(),
        ...(variant.color.trim() ? { color: variant.color.trim() } : {}),
        price: Number(variant.price),
        stock: Number(variant.stock),
      }))
  } catch {
    throw new Error("Hay datos de variantes inválidos")
  }
}

function parseProductSpecs(value: FormDataEntryValue | null): ProductSpec[] {
  if (typeof value !== "string") return []
  let parsed: unknown
  try {
    parsed = JSON.parse(value)
  } catch {
    throw new Error("No se pudieron leer las características técnicas")
  }
  if (!Array.isArray(parsed)) {
    throw new Error("Las características técnicas tienen un formato inválido")
  }
  const specs: ProductSpec[] = []
  for (const item of parsed) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("label" in item) ||
      !("value" in item) ||
      typeof item.label !== "string" ||
      typeof item.value !== "string"
    ) {
      throw new Error("Cada característica necesita etiqueta y valor")
    }
    if (!item.label.trim() || !item.value.trim()) {
      throw new Error("Completa etiqueta y valor o quita la fila vacía")
    }
    specs.push({ label: item.label.trim(), value: item.value.trim() })
  }
  return specs
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}
