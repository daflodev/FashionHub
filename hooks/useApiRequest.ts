"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { isAbortError, normalizeApiError, type ApiError } from "@/lib/api/errors"

export function useApiRequest<T>(
  request: (signal: AbortSignal) => Promise<T>,
  dependencies: readonly unknown[] = [],
) {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const controllerRef = useRef<AbortController | null>(null)
  const requestRef = useRef(request)
  requestRef.current = request
  const dependencyKey = JSON.stringify(dependencies)

  const execute = useCallback(async (signal: AbortSignal) => {
    if (signal.aborted) return
    const isActive = () => controllerRef.current?.signal === signal

    setIsLoading(true)
    setError(null)
    let cancelled = false

    try {
      const result = await requestRef.current(signal)
      if (!signal.aborted && isActive()) {
        setData(result)
      }
    } catch (caught) {
      if (isAbortError(caught, signal) || signal.aborted) {
        cancelled = true
        return
      }
      if (isActive()) {
        setError(normalizeApiError(caught))
      }
    } finally {
      if (!cancelled && !signal.aborted && isActive()) {
        setIsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    execute(controller.signal)

    return () => controller.abort()
  }, [execute, dependencyKey])

  const refetch = useCallback(() => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    void execute(controller.signal)
  }, [execute])

  return { data, isLoading, error, refetch }
}
