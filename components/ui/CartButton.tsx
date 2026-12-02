import React from "react"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button" // Asegúrate de que esta ruta apunte a tu componente Button
import { cn } from "@/lib/utils"

interface CartButtonProps extends React.ComponentProps<typeof Button> {
  count?: number
}

export const CartButton = React.forwardRef<HTMLButtonElement, CartButtonProps>(
  ({ count = 0, className, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        variant="ghost"
        size="icon"
        className={cn("relative hover:bg-slate-100", className)}
        {...props}
      >
        <ShoppingCart className="h-5 w-5" />
        
        {/* Badge del contador */}
        {count > 0 && (
          <span key={count} className="pointer-events-none absolute -right-1.5 -top-1.5 flex h-4 min-w-[1rem] animate-in zoom-in-50 items-center justify-center rounded-full border-[1.5px] border-white bg-[#a1845d] px-1.5 text-[10px] font-bold text-white shadow-sm duration-200">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Button>
    )
  }
)

CartButton.displayName = "CartButton"