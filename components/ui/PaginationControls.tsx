"use client"

import { Button } from "@/components/ui/button"

type PageItem = number | "ellipsis"

interface PaginationControlsProps {
  page: number
  totalPages: number
  total: number
  limit: number
  onPageChange: (page: number) => void
  onLimitChange?: (limit: number) => void
  itemLabel?: string
}

function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  let start = Math.max(2, page - 1)
  let end = Math.min(totalPages - 1, page + 1)
  if (page <= 3) end = 4
  if (page >= totalPages - 2) start = totalPages - 3

  return [
    1,
    ...(start > 2 ? ["ellipsis" as const] : []),
    ...Array.from({ length: end - start + 1 }, (_, index) => start + index),
    ...(end < totalPages - 1 ? ["ellipsis" as const] : []),
    totalPages,
  ]
}

export function PaginationControls({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
  itemLabel = "resultados",
}: PaginationControlsProps) {
  const lastPage = Math.max(1, totalPages)
  const currentPage = Math.min(Math.max(1, page), lastPage)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * limit + 1
  const lastItem = Math.min(currentPage * limit, total)
  const pages = getPageItems(currentPage, lastPage)

  return (
    <div className="flex flex-col gap-3 border-t border-[#eee7dd] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
        <span>Mostrando {firstItem}–{lastItem} de {total} {itemLabel}</span>
        {onLimitChange && (
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Por página
            <select
              aria-label="Cantidad por página"
              className="rounded-md border border-[#e8dfd3] bg-white px-2 py-1 text-sm text-slate-700"
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
            >
              {[10, 20, 50].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        )}
      </div>

      <nav aria-label="Paginación" className="flex items-center gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Anterior
        </Button>
        {pages.map((item, index) => item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-slate-400">…</span>
        ) : (
          <Button
            key={item}
            type="button"
            size="icon"
            variant={item === currentPage ? "default" : "outline"}
            aria-label={`Página ${item}`}
            aria-current={item === currentPage ? "page" : undefined}
            onClick={() => onPageChange(item)}
            className="h-8 w-8"
          >
            {item}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Siguiente
        </Button>
      </nav>
    </div>
  )
}
