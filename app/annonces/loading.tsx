export default function LoadingAnnoncesDjassa() {
  return (
    <div className="bg-[#0B1220] min-h-screen text-[#F8FAFC] px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-10 w-64 rounded-xl bg-[#111827] animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#111827] rounded-xl border border-[#1F2937] overflow-hidden"
            >
              <div className="aspect-square bg-[#0F172A] animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-3.5 w-4/5 rounded bg-[#1F2937] animate-pulse" />
                <div className="h-4 w-1/2 rounded bg-[#1F2937] animate-pulse" />
                <div className="h-3 w-2/3 rounded bg-[#1F2937] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}