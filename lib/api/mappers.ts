import type {
  CategoryDto,
  ProductDto,
  ProductVariantDto,
  ProductSpecDto,
  PaginatedProductsDto,
} from "./types"

export interface MappedCategory {
  id: string
  name: string
  slug: string
  description: string | null
  parentId: string | null
  children: MappedCategory[]
  parent: MappedCategory | null
}

export interface MappedVariant {
  id: string
  productId: string
  sku: string
  size: string
  color: string
  price: number
  stock: number
  weightGrams: number
  isActive: boolean
  images: string[]
}

export interface MappedProduct {
  id: string
  categoryId: string
  slug: string
  name: string
  isFeatured: boolean
  price: number
  originalPrice?: number
  description: string
  category: string
  categorySlug: string
  gender: string
  audience: string
  material: string
  style: string | null
  specs: ProductSpecDto[]
  rating: number
  reviews: number
  stock: number
  images: string[]
  colors: { name: string; hex?: string }[]
  sizes: string[]
  details: string[]
  variants: MappedVariant[]
}

export interface MappedPagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export function mapCategory(category: CategoryDto): MappedCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description ?? null,
    parentId: category.parentId,
    children: (category.children ?? []).map(mapCategory),
    parent: category.parent ? mapCategory(category.parent) : null,
  }
}

function mapVariant(variant: ProductVariantDto): MappedVariant {
  return {
    id: variant.id,
    productId: variant.productId,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    price: Number(variant.price),
    stock: variant.stock,
    weightGrams: Number(variant.weightGrams),
    isActive: variant.isActive,
    images: (variant.images ?? []).map((image) => image.url),
  }
}

export function mapProduct(product: ProductDto): MappedProduct {
  const variants = product.variants.map(mapVariant)
  const orderedImages = [...product.images].sort((a, b) =>
    Number(b.isMain) - Number(a.isMain) || a.position - b.position,
  )
  const sizes = [...new Set(variants.map((variant) => variant.size).filter(Boolean))]
  const colors = [...new Set(variants.map((variant) => variant.color).filter(Boolean))]

  return {
    id: product.id,
    categoryId: product.categoryId,
    slug: product.slug,
    name: product.name,
    isFeatured: product.isFeatured,
    price: Number(product.basePrice),
    description: product.description,
    category: product.category.name,
    categorySlug: product.category.slug,
    gender: product.audience,
    audience: product.audience,
    material: product.material,
    style: product.style ?? null,
    specs: Array.isArray(product.specs)
      ? product.specs.filter(
          (spec) =>
            typeof spec?.label === "string" &&
            typeof spec?.value === "string" &&
            spec.label.trim() !== "" &&
            spec.value.trim() !== "",
        )
      : [],
    rating: 0,
    reviews: 0,
    stock: variants.reduce((total, variant) => total + variant.stock, 0),
    images: orderedImages.map((image) => image.url),
    colors: colors.map((name) => ({ name })),
    sizes,
    details: [],
    variants,
  }
}

export function mapPaginatedProducts(response: PaginatedProductsDto): {
  data: MappedProduct[]
  meta: MappedPagination
} {
  return {
    data: response.data.map(mapProduct),
    meta: response.meta,
  }
}
