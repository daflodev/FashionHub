"use client"

import { useEffect, useRef, useState } from "react"
import { productsService } from "@/lib/api/services"
import type { MappedProduct } from "@/lib/api/mappers"
import { isAbortError, normalizeApiError, type ApiError } from "@/lib/api/errors"

export function useProductDetail(slug: string, initialProduct?: MappedProduct) {
  const [data, setData] = useState<MappedProduct | null>(initialProduct ?? null)
  const [isLoading, setIsLoading] = useState(!initialProduct)
  const [error, setError] = useState<ApiError | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    setIsLoading(true)
    setError(null)
    let cancelled = false
    productsService.getProductBySlug(slug, controller.signal)
      .then((product) => {
        if (!controller.signal.aborted && controllerRef.current === controller) setData(product)
      })
      .catch((caught) => {
        if (isAbortError(caught, controller.signal) || controller.signal.aborted) {
          cancelled = true
          return
        }
        if (controllerRef.current === controller) setError(normalizeApiError(caught))
      })
      .finally(() => {
        if (!cancelled && !controller.signal.aborted && controllerRef.current === controller) setIsLoading(false)
      })
    return () => {
      controller.abort()
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }, [slug])

  return { data, isLoading, error, refetch: () => undefined }
}
