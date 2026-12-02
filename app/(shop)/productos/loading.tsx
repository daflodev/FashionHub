import { Skeleton } from "@/components/ui/skeleton"

export default function ProductsLoading() {
  return (
    <div className="min-h-screen bg-[#faf8f4]">
      <header className="border-b border-[#eee7dd] bg-[#fcfaf7] py-8">
        <div className="container mx-auto max-w-[1400px] px-4 md:px-6">
          <Skeleton className="h-3 w-32 bg-[#eee7dd]" />
          <Skeleton className="mt-3 h-10 w-64 bg-[#eee7dd]" />
          <Skeleton className="mt-3 h-4 w-80 max-w-full bg-[#eee7dd]" />
        </div>
      </header>
      <main className="container mx-auto max-w-[1400px] space-y-7 px-4 py-10 md:px-6">
        <div className="rounded-2xl border border-[#ece3d7] bg-white p-5">
          <div className="flex flex-wrap justify-between gap-4">
            <Skeleton className="h-5 w-32 bg-[#eee7dd]" />
            <Skeleton className="h-9 w-40 bg-[#eee7dd]" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-10 w-full bg-[#eee7dd]" />
            <Skeleton className="h-10 w-full bg-[#eee7dd]" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-[#ece3d7] bg-white p-3">
              <Skeleton className="aspect-[4/5] w-full bg-[#eee7dd]" />
              <Skeleton className="mt-4 h-4 w-4/5 bg-[#eee7dd]" />
              <Skeleton className="mt-2 h-5 w-2/3 bg-[#eee7dd]" />
              <Skeleton className="mt-4 h-9 w-full rounded-full bg-[#eee7dd]" />
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
