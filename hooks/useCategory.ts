"use client"

import { useEffect, useRef, useState } from "react"
import { categoriesService } from "@/lib/api/services"
import type { MappedCategory } from "@/lib/api/mappers"
import { isAbortError, normalizeApiError, type ApiError } from "@/lib/api/errors"

export function useCategory(slug: string) {
  const [data, setData] = useState<MappedCategory | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    setIsLoading(true)
    setError(null)
    let cancelled = false
    categoriesService.getCategoryBySlug(slug, controller.signal)
      .then((category) => {
        if (!controller.signal.aborted && controllerRef.current === controller) setData(category)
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
