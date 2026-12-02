"use client"

import { Banknote, CreditCard, Smartphone, Truck } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCartStore } from "@/store/useCartStore"

export type CheckoutPaymentMethod = "WOMPI_CARD" | "PSE" | "NEQUI" | "COD"

export interface CheckoutBuyer {
  customerName: string
  customerEmail: string
  customerPhone: string
  documentType?: string
  documentNumber?: string
  department: string
  city: string
  neighborhood?: string
  addressLine: string
  addressNotes?: string
  giftMessage?: string
  paymentMethod: CheckoutPaymentMethod
}

interface ShippingFormProps {
  isSubmitting: boolean
  onSubmit: (buyer: CheckoutBuyer) => Promise<void>
}

export function ShippingForm({ isSubmitting, onSubmit }: ShippingFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>("WOMPI_CARD")
  const giftMessage = useCartStore((state) => state.giftMessage)
  const setGiftMessage = useCartStore((state) => state.setGiftMessage)
  const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const firstName = String(formData.get("firstName") ?? "").trim()
    const lastName = String(formData.get("lastName") ?? "").trim()

    await onSubmit({
      customerName: `${firstName} ${lastName}`.trim(),
      customerEmail: String(formData.get("customerEmail") ?? "").trim(),
      customerPhone: String(formData.get("customerPhone") ?? "").trim(),
      documentType: String(formData.get("documentType") ?? "CC"),
      documentNumber: String(formData.get("documentNumber") ?? "").trim() || undefined,
      department: String(formData.get("department") ?? "").trim(),
      city: String(formData.get("city") ?? "").trim(),
      neighborhood: String(formData.get("neighborhood") ?? "").trim() || undefined,
      addressLine: String(formData.get("addressLine") ?? "").trim(),
      addressNotes: String(formData.get("addressNotes") ?? "").trim() || undefined,
      giftMessage: giftMessage.trim() || undefined,
      paymentMethod,
    })
  }

  return (
    <Card className="bg-white shadow-sm border border-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-slate-900">
          <Truck className="h-5 w-5 text-slate-600" />
          <span>Información de Envío</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submitForm} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="firstName">Nombre</Label>
              <Input id="firstName" name="firstName" autoComplete="given-name" required placeholder="Juan" className="bg-slate-50" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lastName">Apellido</Label>
              <Input id="lastName" name="lastName" autoComplete="family-name" required placeholder="Pérez" className="bg-slate-50" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="customerEmail">Correo electrónico</Label>
              <Input id="customerEmail" name="customerEmail" type="email" autoComplete="email" required placeholder="tu@correo.com" className="bg-slate-50" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="customerPhone">Teléfono</Label>
              <Input id="customerPhone" name="customerPhone" type="tel" autoComplete="tel" required minLength={7} placeholder="3001234567" className="bg-slate-50" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="documentType">Tipo de documento (opcional)</Label>
              <select id="documentType" name="documentType" defaultValue="CC" className="h-10 w-full rounded-md border bg-slate-50 px-3 text-sm">
                <option value="CC">Cédula</option>
                <option value="CE">Cédula de extranjería</option>
                <option value="NIT">NIT</option>
                <option value="PASSPORT">Pasaporte</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="documentNumber">Número de documento (opcional)</Label>
              <Input id="documentNumber" name="documentNumber" placeholder="Número de documento" className="bg-slate-50" />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="addressLine">Dirección completa</Label>
            <Input id="addressLine" name="addressLine" autoComplete="street-address" required minLength={5} placeholder="Calle Principal 123" className="bg-slate-50" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <Label htmlFor="city">Ciudad</Label>
              <Input id="city" name="city" autoComplete="address-level2" required placeholder="Cartagena" className="bg-slate-50" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="department">Departamento</Label>
              <Input id="department" name="department" autoComplete="address-level1" required placeholder="Bolívar" className="bg-slate-50" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="neighborhood">Barrio (opcional)</Label>
              <Input id="neighborhood" name="neighborhood" placeholder="Centro" className="bg-slate-50" />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="addressNotes">Indicaciones adicionales (opcional)</Label>
            <Input id="addressNotes" name="addressNotes" placeholder="Apto, referencias, etc." className="bg-slate-50" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="giftMessage">Tarjeta con dedicatoria (opcional)</Label>
            <Textarea
              id="giftMessage"
              value={giftMessage}
              onChange={(event) => setGiftMessage(event.target.value.slice(0, 500))}
              maxLength={500}
              rows={3}
              placeholder="Escribe un mensaje especial para acompañar el regalo..."
              className="bg-slate-50"
            />
            <p className="text-right text-xs text-slate-500">{giftMessage.length}/500</p>
          </div>
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-slate-900">Método de pago</legend>
            <div className="grid gap-3">
              <div className={`rounded-xl border p-3 transition-colors ${paymentMethod === "WOMPI_CARD" || paymentMethod === "PSE" ? "border-[#9b7b52] bg-[#faf7f1]" : "border-slate-200 bg-white"}`}>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethodChoice"
                    checked={paymentMethod === "WOMPI_CARD" || paymentMethod === "PSE"}
                    onChange={() => setPaymentMethod("WOMPI_CARD")}
                    disabled={isSubmitting}
                    className="mt-1 accent-[#8c704c]"
                  />
                  <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[#8c704c]" />
                  <span>
                    <span className="block text-sm font-medium text-slate-900">Tarjeta / PSE</span>
                    <span className="block text-xs text-slate-500">Simulación de pasarela Wompi Sandbox</span>
                  </span>
                </label>
                {(paymentMethod === "WOMPI_CARD" || paymentMethod === "PSE") && (
                  <select
                    aria-label="Tipo de pago Wompi"
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value as "WOMPI_CARD" | "PSE")}
                    disabled={isSubmitting}
                    className="mt-3 ml-8 h-9 w-[calc(100%-2rem)] rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="WOMPI_CARD">Tarjeta</option>
                    <option value="PSE">PSE</option>
                  </select>
                )}
              </div>
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${paymentMethod === "NEQUI" ? "border-[#9b7b52] bg-[#faf7f1]" : "border-slate-200 bg-white"}`}>
                <input
                  type="radio"
                  name="paymentMethodChoice"
                  checked={paymentMethod === "NEQUI"}
                  onChange={() => setPaymentMethod("NEQUI")}
                  disabled={isSubmitting}
                  className="mt-1 accent-[#8c704c]"
                />
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#8c704c]" />
                <span>
                  <span className="block text-sm font-medium text-slate-900">Nequi / DaviPlata</span>
                  <span className="block text-xs text-slate-500">Pago digital simulado para portafolio</span>
                </span>
              </label>
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${paymentMethod === "COD" ? "border-[#9b7b52] bg-[#faf7f1]" : "border-slate-200 bg-white"}`}>
                <input
                  type="radio"
                  name="paymentMethodChoice"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  disabled={isSubmitting}
                  className="mt-1 accent-[#8c704c]"
                />
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-[#8c704c]" />
                <span>
                  <span className="block text-sm font-medium text-slate-900">Pago contra entrega</span>
                  <span className="block text-xs text-slate-500">Pagas cuando recibas tu pedido</span>
                </span>
              </label>
            </div>
          </fieldset>
          <Button type="submit" disabled={isSubmitting} className="w-full bg-[#8c704c] text-white hover:bg-[#725a3c]">
            {isSubmitting ? "Creando pedido..." : "Confirmar pedido"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}