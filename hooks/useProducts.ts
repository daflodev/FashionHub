"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { productsService } from "@/lib/api/services"
import type { MappedPagination, MappedProduct } from "@/lib/api/mappers"
import { isAbortError, normalizeApiError, type ApiError } from "@/lib/api/errors"
import type { ProductFilters } from "@/lib/api/types"

export function useProducts(filters: ProductFilters) {
  const [data, setData] = useState<MappedProduct[]>([])
  const [meta, setMeta] = useState<MappedPagination | undefined>()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const controllerRef = useRef<AbortController | null>(null)
  const filtersKey = JSON.stringify(filters)
  const stableFilters = useMemo(() => JSON.parse(filtersKey) as ProductFilters, [filtersKey])

  const load = useCallback(async (signal?: AbortSignal) => {
    if (signal?.aborted) return
    const isActive = () => !signal || controllerRef.current?.signal === signal

    setIsLoading(true)
    setError(null)
    let cancelled = false
    try {
      const response = await productsService.getProducts(stableFilters, signal)
      if (!signal?.aborted && isActive()) {
        setData(response.data)
        setMeta(response.meta)
      }
    } catch (caught) {
      if (isAbortError(caught, signal) || signal?.aborted) {
        cancelled = true
        return
      }
      if (isActive()) setError(normalizeApiError(caught))
    } finally {
      if (!cancelled && !signal?.aborted && isActive()) setIsLoading(false)
    }
  }, [stableFilters])

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    load(controller.signal)
    return () => {
      controller.abort()
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }, [load])

  const refetch = () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    void load(controller.signal)
  }

  return { data, meta, isLoading, error, refetch }
}
