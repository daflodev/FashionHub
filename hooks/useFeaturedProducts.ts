"use client"

import { useEffect, useRef, useState } from "react"
import { productsService } from "@/lib/api/services"
import type { MappedProduct } from "@/lib/api/mappers"
import { isAbortError, normalizeApiError, type ApiError } from "@/lib/api/errors"

export function useFeaturedProducts() {
  const [data, setData] = useState<MappedProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    setIsLoading(true)
    setError(null)
    let cancelled = false
    productsService.getFeaturedProducts(controller.signal)
      .then((products) => {
        if (!controller.signal.aborted && controllerRef.current === controller) setData(products)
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
  }, [])

  return { data, isLoading, error }
}
