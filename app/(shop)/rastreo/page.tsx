import { OrderTrackingForm } from "@/components/order-tracking/OrderTrackingForm"

export default async function TrackingPage({
  searchParams,
}: {
  searchParams: Promise<{ orden?: string; contact?: string }>
}) {
  const { orden, contact } = await searchParams

  return (
    <main className="min-h-screen bg-[#faf8f4] py-10 sm:py-12 lg:py-16">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a1845d]">FashionHub</p>
          <h1 className="mt-2 font-serif text-3xl text-[#3d342a]">Rastrea tu pedido</h1>
        </div>
        <OrderTrackingForm initialOrderNumber={orden} initialContact={contact} />
      </div>
    </main>
  )
}
