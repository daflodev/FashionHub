import { apiRequest, cleanQueryParams } from "./client"
import {
  mapCategory,
  mapPaginatedProducts,
  mapProduct,
  type MappedCategory,
  type MappedProduct,
  type MappedPagination,
} from "./mappers"
import type {
  CategoryDto,
  CreateReviewInput,
  PaginatedProductsDto,
  ProductReviewsDto,
  ProductDto,
  ProductFilters,
  ReviewDto,
} from "./types"

export const categoriesService = {
  async getCategoriesTree(signal?: AbortSignal): Promise<MappedCategory[]> {
    const categories = await apiRequest<CategoryDto[]>("/categories", {}, signal)
    return categories.map(mapCategory)
  },

  async getCategoryBySlug(slug: string, signal?: AbortSignal): Promise<MappedCategory> {
    const category = await apiRequest<CategoryDto>(`/categories/${encodeURIComponent(slug)}`, {}, signal)
    return mapCategory(category)
  },
}

export const productsService = {
  async getProducts(
    filters: ProductFilters = {},
    signal?: AbortSignal,
  ): Promise<{ data: MappedProduct[]; meta: MappedPagination }> {
    const query = cleanQueryParams(filters)
    const path = `/products${query.toString() ? `?${query.toString()}` : ""}`
    const response = await apiRequest<PaginatedProductsDto>(path, {}, signal)
    return mapPaginatedProducts(response)
  },

  async getFeaturedProducts(signal?: AbortSignal): Promise<MappedProduct[]> {
    const products = await apiRequest<ProductDto[]>("/products/featured", {}, signal)
    return products.map(mapProduct)
  },

  async getProductBySlug(slug: string, signal?: AbortSignal): Promise<MappedProduct> {
    const product = await apiRequest<ProductDto>(`/products/${encodeURIComponent(slug)}`, {}, signal)
    return mapProduct(product)
  },
}

export const reviewsService = {
  getProductReviews(productId: string, signal?: AbortSignal) {
    return apiRequest<ProductReviewsDto>(
      `/products/${encodeURIComponent(productId)}/reviews`,
      {},
      signal,
    )
  },

  createProductReview(productId: string, input: CreateReviewInput) {
    return apiRequest<ReviewDto>(
      `/products/${encodeURIComponent(productId)}/reviews`,
      { method: "POST", body: JSON.stringify(input) },
    )
  },
}
