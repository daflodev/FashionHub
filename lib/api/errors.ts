export interface ApiError {
  statusCode: number
  message: string
  error?: string
}

export function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true

  if (error instanceof Error) {
    if (error.name === "AbortError") return true
    if (error.message.toLowerCase().includes("aborted")) return true
  }

  if (typeof error === "string") return error.toLowerCase().includes("aborted")

  if (typeof error === "object" && error !== null && "message" in error) {
    const message = error.message
    return typeof message === "string" && message.toLowerCase().includes("aborted")
  }

  return false
}

export function normalizeApiError(error: unknown, statusCode = 0): ApiError {
  if (typeof error === "object" && error !== null) {
    const response = error as { statusCode?: number; message?: string; error?: string }
    return {
      statusCode: response.statusCode ?? statusCode,
      message: Array.isArray(response.message) ? response.message.join(", ") : response.message ?? "Error al consultar la API",
      error: response.error,
    }
  }

  if (error instanceof Error) {
    return { statusCode, message: error.message }
  }

  return { statusCode, message: "Error al consultar la API" }
}
