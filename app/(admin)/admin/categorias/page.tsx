"use client"

import { FormEvent, useCallback, useEffect, useState } from "react"
import { Pencil, Plus, Tags, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { apiRequest, cleanQueryParams } from "@/lib/api/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PaginationControls } from "@/components/ui/PaginationControls"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"

interface AdminCategory {
  id: string
  name: string
  slug: string
  description: string | null
  parentId: string | null
  isActive: boolean
  _count: { products: number; children: number }
}

interface AdminCategoriesResponse {
  data: AdminCategory[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCategory | null>(null)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [pendingCategory, setPendingCategory] = useState<AdminCategory | null>(null)
  const [isDeactivating, setIsDeactivating] = useState(false)

  const loadCategories = useCallback(async () => {
    setIsLoading(true)
    try {
      const query = cleanQueryParams({ page, limit, search: search.trim() })
      const result = await apiRequest<AdminCategoriesResponse>(`/categories/admin?${query}`)
      const lastPage = Math.max(1, result.meta.totalPages)
      if (page > lastPage) {
        setPage(lastPage)
        return
      }
      setCategories(result.data)
      setTotal(result.meta.total)
      setTotalPages(lastPage)
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudieron cargar las categorías")
    } finally {
      setIsLoading(false)
    }
  }, [limit, page, search])

  useEffect(() => {
    void loadCategories()
  }, [loadCategories])

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const body = {
      name: String(formData.get("name") ?? "").trim(),
      slug: String(formData.get("slug") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim() || null,
      isActive: formData.get("isActive") === "on",
    }
    try {
      if (editing) {
        await apiRequest(`/categories/${encodeURIComponent(editing.id)}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        })
        toast.success("Categoría actualizada")
      } else {
        await apiRequest("/categories", {
          method: "POST",
          body: JSON.stringify(body),
        })
        toast.success("Categoría creada")
      }
      setDialogOpen(false)
      await loadCategories()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo guardar la categoría")
    }
  }

  const deactivate = async () => {
    if (!pendingCategory) return
    setIsDeactivating(true)
    try {
      await apiRequest(`/categories/${encodeURIComponent(pendingCategory.id)}`, { method: "DELETE" })
      toast.success("Categoría desactivada. Sus productos dejarán de mostrarse en la tienda.")
      setPendingCategory(null)
      await loadCategories()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "No se pudo desactivar la categoría")
      throw caught
    } finally {
      setIsDeactivating(false)
    }
  }

  const updateSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-slate-200 bg-white px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex w-full items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Categorías</h1>
            <p className="mt-1 text-sm text-slate-500">
              Organiza y describe las categorías de la colección.
            </p>
          </div>
          <Button onClick={() => { setEditing(null); setDialogOpen(true) }}>
            <Plus className="mr-2 h-4 w-4" /> Nueva categoría
          </Button>
        </div>
      </header>

      <main className="w-full space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Tags className="h-4 w-4 text-slate-400" />
            <Input value={search} onChange={(event) => updateSearch(event.target.value)} placeholder="Buscar categoría" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Listado ({total})</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
            <Table className="min-w-[640px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Productos</TableHead>
                  <TableHead>Subcategorías</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.name}</TableCell>
                    <TableCell className="text-slate-500">{category.slug}</TableCell>
                    <TableCell>{category._count.products}</TableCell>
                    <TableCell>{category._count.children}</TableCell>
                    <TableCell>
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive ? "Activa" : "Archivada"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="icon" variant="outline" aria-label="Editar categoría" onClick={() => { setEditing(category); setDialogOpen(true) }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {category.isActive && (
                          <Button size="icon" variant="ghost" aria-label="Desactivar categoría" onClick={() => setPendingCategory(category)}>
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {isLoading && <TableRow><TableCell colSpan={6} className="py-10 text-center text-slate-500">Cargando categorías...</TableCell></TableRow>}
                {!isLoading && categories.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-slate-500">No se encontraron categorías.</TableCell></TableRow>}
              </TableBody>
            </Table>
            </div>
          </CardContent>
          <PaginationControls
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            itemLabel="categorías"
            onPageChange={setPage}
            onLimitChange={(value) => { setLimit(value); setPage(1) }}
          />
        </Card>
      </main>

      <CategoryDialog
        key={editing?.id ?? "new-category"}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editing}
        onSubmit={saveCategory}
      />
      <ConfirmDialog
        open={Boolean(pendingCategory)}
        onOpenChange={(open) => { if (!open && !isDeactivating) setPendingCategory(null) }}
        title="Desactivar categoría"
        description={pendingCategory ? `La categoría “${pendingCategory.name}” y sus subcategorías dejarán de mostrarse en la tienda. Los productos seguirán guardados.` : ""}
        confirmLabel="Desactivar categoría"
        cancelLabel="Cancelar"
        variant="destructive"
        isLoading={isDeactivating}
        onConfirm={deactivate}
      />
    </div>
  )
}

function CategoryDialog({
  open,
  onOpenChange,
  category,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: AdminCategory | null
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
}) {
  const [name, setName] = useState(category?.name ?? "")
  const [slug, setSlug] = useState(category?.slug ?? "")
  const [slugEdited, setSlugEdited] = useState(Boolean(category))

  useEffect(() => {
    if (!open) return
    setName(category?.name ?? "")
    setSlug(category?.slug ?? "")
    setSlugEdited(Boolean(category))
  }, [open, category])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader><DialogTitle>{category ? "Editar categoría" : "Crear categoría"}</DialogTitle></DialogHeader>
        <form onSubmit={(event) => void onSubmit(event)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="category-name">Nombre</Label>
            <Input
              id="category-name"
              name="name"
              value={name}
              onChange={(event) => {
                const value = event.target.value
                setName(value)
                if (!slugEdited) setSlug(slugify(value))
              }}
              maxLength={100}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category-slug">Slug</Label>
            <Input
              id="category-slug"
              name="slug"
              value={slug}
              onChange={(event) => {
                setSlugEdited(true)
                setSlug(slugify(event.target.value))
              }}
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category-description">Descripción</Label>
            <Textarea id="category-description" name="description" maxLength={2000} defaultValue={category?.description ?? ""} rows={3} />
          </div>
          <label className="flex items-center justify-between rounded-lg border p-3 text-sm">
            <span>{category?.isActive ? "Categoría activa" : "Categoría archivada"}</span>
            <Switch name="isActive" defaultChecked={category?.isActive ?? true} aria-label="Categoría activa" />
          </label>
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit">{category ? "Guardar cambios" : "Crear categoría"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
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
