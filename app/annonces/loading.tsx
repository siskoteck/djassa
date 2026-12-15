export default function LoadingCatalogueDjassa() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 animate-pulse">
      <div className="h-14 bg-[var(--djassa-surface)] border border-[var(--djassa-border)] rounded-2xl mb-4" />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-[var(--djassa-surface)] border border-[var(--djassa-border)] rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] w-full bg-gray-200/60 dark:bg-slate-800/80" />
            <div className="p-3 space-y-2">
              <div className="h-3.5 w-4/5 bg-gray-200/60 dark:bg-slate-800/80 rounded" />
              <div className="h-4 w-1/2 bg-emerald-500/20 rounded" />
              <div className="h-3 w-2/3 bg-gray-200/60 dark:bg-slate-800/80 rounded" />
              <div className="h-8 w-full bg-gray-200/60 dark:bg-slate-800/80 rounded-lg mt-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}