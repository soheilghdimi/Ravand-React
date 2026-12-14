type Props = {
  cards?: number;
  rows?: number;
};

export function PageSkeleton({ cards = 2, rows = 3 }: Props) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="در حال بارگذاری اطلاعات"
      className="animate-pulse space-y-6 o"
    >
      <div className="space-y-2">
        <div className="h-7 w-36 rounded-lg bg-slate-200" />
        <div className="h-3 w-64 max-w-full rounded bg-slate-100" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border bg-white p-5"
          >
            <div className="h-3 w-24 rounded bg-slate-100" />
            <div className="mt-5 h-7 w-32 rounded bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
        <div className="mb-5 h-5 w-36 rounded bg-slate-200" />
        <div className="space-y-3">
          {Array.from({ length: rows }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-3 gap-3 border-b border-slate-100 py-4 last:border-0"
            >
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-4/5 rounded bg-slate-100" />
              <div className="h-4 w-3/5 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">در حال بارگذاری…</span>
    </div>
  );
}
