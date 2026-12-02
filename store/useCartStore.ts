import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  variantId: string
  productId: string
  categoryId: string
  isActive: boolean
  slug: string
  name: string
  sku: string
  color: string
  size: string
  unitPrice: number
  stock: number
  imageUrl: string
  quantity: number
}

export interface CartTotals {
  subtotal: number
  comboDiscount: number
  shippingCost: number
  total: number
}

export const CART_PRICING = {
  freeShippingThreshold: 150_000,
  shippingCost: 12_000,
  comboDiscountPercent: 12,
  comboMinCategories: 3,
} as const

export function calculateCartTotals(items: CartItem[]): CartTotals {
  const subtotal = items.reduce((total, item) => total + item.unitPrice * item.quantity, 0)
  const categoryValues = new Map<string, { grossValue: number; highestUnitPrice: number }>()

  for (const item of items) {
    if (!item.isActive || item.stock < 1 || item.quantity < 1 || !item.categoryId) continue
    const category = categoryValues.get(item.categoryId) ?? {
      grossValue: 0,
      highestUnitPrice: item.unitPrice,
    }
    category.grossValue += item.unitPrice * item.quantity
    category.highestUnitPrice = Math.max(category.highestUnitPrice, item.unitPrice)
    categoryValues.set(item.categoryId, category)
  }

  const selectedCategories = [...categoryValues.values()]
    .sort((left, right) => right.grossValue - left.grossValue)
    .slice(0, categoryValues.size >= CART_PRICING.comboMinCategories ? 3 : 0)
  const comboDiscount = Math.round(
    selectedCategories.reduce((total, category) => total + category.highestUnitPrice, 0) *
      (CART_PRICING.comboDiscountPercent / 100) *
      100,
  ) / 100
  const discountedSubtotal = subtotal - comboDiscount
  const shippingCost =
    items.length > 0 && discountedSubtotal < CART_PRICING.freeShippingThreshold
      ? CART_PRICING.shippingCost
      : 0

  return {
    subtotal,
    comboDiscount,
    shippingCost,
    total: discountedSubtotal + shippingCost,
  }
}

interface CartStore {
  items: CartItem[]
  subtotal: number
  comboDiscount: number
  shippingCost: number
  total: number
  isDrawerOpen: boolean
  giftMessage: string
  addItem: (item: CartItem) => void
  setGiftMessage: (message: string) => void
  openCart: () => void
  closeCart: () => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      ...calculateCartTotals([]),
      isDrawerOpen: false,
      giftMessage: "",
      setGiftMessage: (giftMessage) => set({ giftMessage }),
      openCart: () => set({ isDrawerOpen: true }),
      closeCart: () => set({ isDrawerOpen: false }),
      addItem: (newItem) =>
        set((state) => {
          if (!newItem.isActive || newItem.stock < 1) return state
          const normalizedQuantity = Math.max(1, Math.min(newItem.quantity, newItem.stock))
          const existingItem = state.items.find((item) => item.variantId === newItem.variantId)
          let items: CartItem[]
          if (existingItem) {
            items = state.items.map((item) =>
                item.variantId === newItem.variantId
                  ? {
                      ...newItem,
                      quantity: Math.max(1, Math.min(item.quantity + normalizedQuantity, newItem.stock)),
                    }
                  : item
              )
          } else {
            items = [...state.items, { ...newItem, quantity: normalizedQuantity }]
          }
          return {
            items,
            ...calculateCartTotals(items),
            isDrawerOpen: true,
          }
        }),
      removeItem: (variantId) =>
        set((state) => {
          const items = state.items.filter((item) => item.variantId !== variantId)
          return { items, ...calculateCartTotals(items) }
        }),
      updateQuantity: (variantId, quantity) =>
        set((state) => {
          const items = state.items.flatMap((item) => {
            if (item.variantId !== variantId) return [item]
            if (item.stock < 1) return []
            return [{ ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) }]
          })
          return { items, ...calculateCartTotals(items) }
        }),
      clearCart: () => set({
        items: [],
        ...calculateCartTotals([]),
        giftMessage: "",
        isDrawerOpen: false,
      }),
    }),
    {
      name: 'cart-storage',
      merge: (persistedState, currentState) => {
        const persisted = persistedState as {
          items?: Array<Record<string, unknown>>
          giftMessage?: unknown
        } | undefined
        const items = (persisted?.items ?? [])
          .map((item) => {
            const stock = Number(item.stock ?? 1)
            return {
              variantId: String(item.variantId ?? item.id ?? ""),
              productId: String(item.productId ?? item.id ?? ""),
              categoryId: String(item.categoryId ?? ""),
              isActive: item.isActive !== false,
              slug: String(item.slug ?? ""),
              name: String(item.name ?? ""),
              sku: String(item.sku ?? ""),
              color: String(item.color ?? ""),
              size: String(item.size ?? ""),
              unitPrice: Number(item.unitPrice ?? item.price ?? 0),
              stock,
              imageUrl: String(item.imageUrl ?? item.image ?? ""),
              quantity: Math.max(1, Math.min(Number(item.quantity ?? 1), stock)),
            }
          })
          .filter((item) => item.stock > 0 && item.variantId !== "") as CartItem[]
        return {
          ...currentState,
          items,
          ...calculateCartTotals(items),
          isDrawerOpen: false,
          giftMessage: typeof persisted?.giftMessage === "string" ? persisted.giftMessage.slice(0, 500) : "",
        }
      },
    }
  )
)