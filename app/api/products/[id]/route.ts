import { NextResponse } from 'next/server'
import { productsService } from '@/lib/api/services'
import { HttpApiError } from '@/lib/api/client'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> } 
) {
  const resolvedParams = await params
  const productId = resolvedParams.id
  
  try {
    const product = await productsService.getProductBySlug(productId)
    return NextResponse.json(product)
  } catch (caught) {
    const statusCode = caught instanceof HttpApiError
      ? caught.statusCode
      : 502
    const message = caught instanceof Error ? caught.message : 'No se pudo consultar el producto'
    return NextResponse.json(
      { statusCode, error: statusCode === 404 ? 'Not Found' : 'ProductProxyError', message },
      { status: statusCode },
    )
  }
}