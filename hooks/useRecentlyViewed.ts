"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "fashionhub:recently-viewed"
const MAX_RECENT_PRODUCTS = 6

export interface RecentlyViewedProduct {
  id: string
  slug: string
  name: string
  price: number
  image: string
  category: string
}

function isRecentlyViewedProduct(value: unknown): value is RecentlyViewedProduct {
  if (!value || typeof value !== "object") return false
  const product = value as Record<string, unknown>
  return (
    typeof product.id === "string" &&
    typeof product.slug === "string" &&
    typeof product.name === "string" &&
    typeof product.price === "number" &&
    typeof product.image === "string" &&
    typeof product.category === "string"
  )
}

export function useRecentlyViewed(currentProduct: RecentlyViewedProduct) {
  const [recentProducts, setRecentProducts] = useState<RecentlyViewedProduct[]>([])

  useEffect(() => {
    let storedProducts: RecentlyViewedProduct[] = []

    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown
      if (Array.isArray(stored)) {
        storedProducts = stored.filter(isRecentlyViewedProduct)
      }
    } catch {
      storedProducts = []
    }

    const previousProducts = storedProducts.filter(
      (product) => product.id !== currentProduct.id,
    )
    const updatedProducts = [currentProduct, ...previousProducts].slice(
      0,
      MAX_RECENT_PRODUCTS,
    )
    setRecentProducts(updatedProducts.filter((product) => product.id !== currentProduct.id))

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts))
    } catch {
      // Storage can be unavailable in private browsing contexts.
    }
  }, [
    currentProduct.category,
    currentProduct.id,
    currentProduct.image,
    currentProduct.name,
    currentProduct.price,
    currentProduct.slug,
  ])

  return recentProducts
}
