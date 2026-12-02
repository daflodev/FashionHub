import { isAbortError, normalizeApiError, type ApiError } from "./errors"

const API_PATH = "/api/v1"

export class HttpApiError extends Error {
  statusCode: number
  error?: string

  constructor(apiError: ApiError) {
    super(apiError.message)
    this.name = "ApiError"
    this.statusCode = apiError.statusCode
    this.error = apiError.error
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  signal?: AbortSignal,
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const apiUrl = `${API_PATH}${normalizedPath}`
  const url = typeof window === "undefined"
    ? new URL(apiUrl, process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000").toString()
    : apiUrl
  const headers = new Headers(options.headers)
  const hasBody = options.body !== undefined && options.body !== null
  const isFormData = hasBody && typeof FormData !== "undefined" && options.body instanceof FormData
  if (hasBody && !isFormData) headers.set("Content-Type", "application/json")
  else headers.delete("Content-Type")
  headers.set("Accept", "application/json")

  try {
    if (signal?.aborted) {
      throw new DOMException("The operation was aborted", "AbortError")
    }

    const response = await fetch(url, {
      ...options,
      headers,
      signal,
      credentials: "include",
    })
    let body: unknown = null

    try {
      body = await response.json()
    } catch (error) {
      if (isAbortError(error, signal)) throw error
      body = null
    }

    if (!response.ok) {
      const apiError = new HttpApiError(normalizeApiError(body, response.status))
      if (response.status === 401 && typeof window !== "undefined") {
        const currentPath = window.location.pathname
        if (currentPath.startsWith("/admin") && currentPath !== "/admin/login") {
          window.location.href = "/admin/login"
        }
      }
      throw apiError
    }

    return body as T
  } catch (error) {
    if (isAbortError(error, signal)) throw error
    if (error instanceof HttpApiError) throw error
    throw new HttpApiError(normalizeApiError(error))
  }
}

export function cleanQueryParams(filters: object): URLSearchParams {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value))
    }
  })

  return params
}
