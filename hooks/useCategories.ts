"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { categoriesService } from "@/lib/api/services"
import type { MappedCategory } from "@/lib/api/mappers"
import { isAbortError, normalizeApiError, type ApiError } from "@/lib/api/errors"

export function useCategories() {
  const [data, setData] = useState<MappedCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const refetch = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setIsLoading(true)
    setError(null)
    let cancelled = false
    try {
      const categories = await categoriesService.getCategoriesTree(controller.signal)
      if (!controller.signal.aborted && controllerRef.current === controller) setData(categories)
    } catch (caught) {
      if (isAbortError(caught, controller.signal) || controller.signal.aborted) {
        cancelled = true
        return
      }
      if (controllerRef.current === controller) {
        setError(normalizeApiError(caught))
      }
    } finally {
      if (!cancelled && !controller.signal.aborted && controllerRef.current === controller) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refetch()

    return () => {
      controllerRef.current?.abort()
      controllerRef.current = null
    }
  }, [refetch])

  return { data, isLoading, error, refetch }
}
