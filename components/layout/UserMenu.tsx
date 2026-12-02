"use client"

import Link from "next/link"

export function UserMenu() {
  return (
    <div className="flex items-center space-x-4">
      <Link href="/rastreo" className="text-sm text-[#594c3c] hover:text-[#8c704c]">
        Rastrear pedido
      </Link>
    </div>
  )
}