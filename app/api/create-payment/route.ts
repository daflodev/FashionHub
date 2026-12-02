import { NextResponse } from "next/server"
import Stripe from "stripe"

const API_URL = process.env.INTERNAL_API_URL
  || process.env.NEXT_PUBLIC_API_URL
  || "http://localhost:4000/api/v1"

interface CreatedOrder {
  orderNumber: string
  trackingToken: string
  status: string
  subtotal: string | number
  shippingCost: string | number
  total: string | number
  items: Array<{
    productNameSnapshot: string
    variantLabelSnapshot: string
    unitPrice: string | number
    quantity: number
  }>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isCreatedOrder(value: unknown): value is CreatedOrder {
  if (!isRecord(value)) return false
  return (
    typeof value.orderNumber === "string" &&
    (typeof value.total === "number" || typeof value.total === "string") &&
    Array.isArray(value.items)
  )
}

export async function POST(req: Request) {
  let orderNumber: string | undefined
  try {
    const body: unknown = await req.json()
    if (!isRecord(body) || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Datos de pedido inválidos" }, { status: 400 })
    }

    const orderResponse = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    })
    const orderResult: unknown = await orderResponse.json()
    if (!orderResponse.ok) {
      return NextResponse.json(orderResult, { status: orderResponse.status })
    }
    if (!isCreatedOrder(orderResult)) {
      return NextResponse.json({ error: "Respuesta inválida al crear el pedido" }, { status: 502 })
    }

    orderNumber = orderResult.orderNumber
    const total = Number(orderResult.total)
    if (!Number.isSafeInteger(Math.round(total)) || total <= 0) {
      return NextResponse.json({ error: "El total del pedido no es válido" }, { status: 502 })
    }

    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
      throw new Error("STRIPE_SECRET_KEY no está configurada")
    }
    const stripe = new Stripe(secretKey, { apiVersion: "2026-06-24.dahlia" })
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total),
      currency: "cop",
      metadata: {
        order_number: orderResult.orderNumber,
      },
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      order: orderResult,
    })
  } catch (error: unknown) {
    console.error("Error al crear el pedido o iniciar el pago:", error)
    return NextResponse.json(
      {
        error: orderNumber
          ? `El pedido ${orderNumber} fue creado, pero no se pudo iniciar el pago. Puedes rastrearlo en /rastreo.`
          : "No se pudo crear el pedido",
      },
      { status: 500 },
    )
  }
}