import { NextResponse } from 'next/server'
import { productsService } from '@/lib/api/services'
import { HttpApiError } from '@/lib/api/client'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  try {
    const categoria = searchParams.get('categoria')
    const genero = searchParams.get('genero')
    const products = await productsService.getProducts({
      category: categoria || undefined,
      audience: genero ? (genero.toUpperCase() as 'HOMBRE' | 'MUJER' | 'NINOS' | 'UNISEX') : undefined,
      search: searchParams.get('search') || undefined,
    })
    return NextResponse.json(products)
  } catch (caught) {
    const statusCode = caught instanceof HttpApiError && caught.statusCode >= 400 && caught.statusCode <= 599
      ? caught.statusCode
      : 502
    const message = caught instanceof Error ? caught.message : 'Error al consultar productos'
    return NextResponse.json(
      { statusCode, error: 'ProductProxyError', message },
      { status: statusCode },
    )
  }
}