"use client"

import { useEffect, useState } from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { LoaderCircle } from "lucide-react"

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel: string
  cancelLabel: string
  variant?: "default" | "destructive"
  isLoading?: boolean
  onConfirm: () => Promise<void> | void
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "default",
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const busy = isLoading || isSubmitting

  useEffect(() => {
    if (!open) setError("")
  }, [open])

  const handleConfirm = async () => {
    setError("")
    setIsSubmitting(true)
    try {
      await onConfirm()
      onOpenChange(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo completar la acción.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => {
      if (!busy) onOpenChange(nextOpen)
    }}>
      <AlertDialogContent className="w-[95vw] max-w-lg rounded-2xl border-[#e9e0d4] bg-[#fffdf9]">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-serif text-xl text-[#3d342a]">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-6 text-slate-600">{description}</AlertDialogDescription>
          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel disabled={busy} className="mt-0 rounded-full border-[#e8dfd3]">
            {cancelLabel}
          </AlertDialogCancel>
          <Button
            type="button"
            variant={variant === "destructive" ? "destructive" : "default"}
            disabled={busy}
            onClick={() => void handleConfirm()}
            className={variant === "destructive" ? "rounded-full bg-[#a34c3b] hover:bg-[#8d3e30]" : "rounded-full bg-[#3d342a] hover:bg-[#594c3c]"}
          >
            {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {busy ? "Procesando..." : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
