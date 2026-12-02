export type Audience = "HOMBRE" | "MUJER" | "NINOS" | "UNISEX"
export type Material =
  | "ORO"
  | "PLATA"
  | "FANTASIA"
  | "ACERO_INOXIDABLE"
  | "ALGODON"
  | "POLIESTER"
  | "CUERO"
  | "ACETATO"
  | "OTRO"

export interface CategoryDto {
  id: string
  name: string
  slug: string
  description?: string | null
  parentId: string | null
  createdAt?: string
  children?: CategoryDto[]
  parent?: CategoryDto | null
}

export interface ProductImageDto {
  id: string
  url: string
  publicId: string | null
  position: number
  isMain: boolean
  productId: string
  variantId: string | null
}

export interface ProductVariantDto {
  id: string
  productId: string
  sku: string
  size: string
  color: string
  price: string | number
  stock: number
  weightGrams: string | number
  isActive: boolean
  createdAt?: string
  updatedAt?: string
  images?: ProductImageDto[]
}

export interface ProductSpecDto {
  label: string
  value: string
}

export interface ProductDto {
  id: string
  name: string
  slug: string
  description: string
  audience: Audience
  material: Material
  style?: string | null
  specs?: ProductSpecDto[] | null
  basePrice: string | number
  isFeatured: boolean
  isActive: boolean
  categoryId: string
  createdAt: string
  updatedAt: string
  category: {
    id: string
    name: string
    slug: string
    parent?: CategoryDto | null
  }
  images: ProductImageDto[]
  variants: ProductVariantDto[]
}

export interface PaginatedProductsDto {
  data: ProductDto[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface ReviewDto {
  id: string
  authorName: string
  rating: number
  comment: string
  isVerified: boolean
  createdAt: string
}

export interface ProductReviewsDto {
  data: ReviewDto[]
  averageRating: number
  totalReviews: number
}

export interface CreateReviewInput {
  orderCode: string
  contact: string
  authorName: string
  rating: number
  comment: string
}

export interface ProductFilters {
  search?: string
  category?: string
  audience?: Audience
  material?: Material
  style?: string
  size?: string
  color?: string
  minPrice?: number
  maxPrice?: number
  isFeatured?: boolean
  sort?: "newest" | "price_asc" | "price_desc"
  page?: number
  limit?: number
}
