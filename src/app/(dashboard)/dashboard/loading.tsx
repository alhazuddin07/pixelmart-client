
export default function DashboardLoading() {
  return (
    <div className="w-full animate-pulse space-y-8">
      {/* Page heading */}
      <div className="space-y-3">
        <div className="h-8 w-56 rounded-lg bg-[#294D61]/60" />
        <div className="h-4 w-72 max-w-full rounded bg-[#294D61]/40" />
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-[#294D61] bg-[#072E33] p-5 space-y-4"
          >
            <div className="h-4 w-28 rounded bg-[#294D61]/60" />
            <div className="h-8 w-20 rounded bg-[#0C7075]/50" />
            <div className="h-3 w-36 rounded bg-[#294D61]/40" />
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 rounded-xl border border-[#294D61] bg-[#072E33] p-5 xl:col-span-2">
          <div className="h-6 w-40 rounded bg-[#294D61]/60" />

          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="h-11 w-11 shrink-0 rounded-lg bg-[#0C7075]/50" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/2 rounded bg-[#294D61]/60" />
                  <div className="h-3 w-1/3 rounded bg-[#294D61]/40" />
                </div>
                <div className="h-5 w-16 rounded bg-[#0C7075]/40" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 rounded-xl border border-[#294D61] bg-[#072E33] p-5">
          <div className="h-6 w-36 rounded bg-[#294D61]/60" />

          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#0C7075]/50" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-3/4 rounded bg-[#294D61]/60" />
                <div className="h-3 w-1/2 rounded bg-[#294D61]/40" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
