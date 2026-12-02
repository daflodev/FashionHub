import { create } from "zustand"
import { persist } from "zustand/middleware"

interface WishlistStore {
  productIds: string[]
  toggleProduct: (productId: string) => void
  clearWishlist: () => void
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set) => ({
      productIds: [],
      toggleProduct: (productId) =>
        set((state) => ({
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
        })),
      clearWishlist: () => set({ productIds: [] }),
    }),
    { name: "wishlist-storage" },
  ),
)
