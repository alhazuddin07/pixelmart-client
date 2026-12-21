// Shared skeleton block style (gradient + pulse)
const bone =
  "animate-pulse bg-gradient-to-r from-[#294D61]/60 via-[#35D5D0]/15 to-[#294D61]/60";

const card =
  "overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/70 to-[#072E33]/50 shadow-lg shadow-black/20 sm:rounded-3xl";

export default function HomeLoading() {
  return (
    <main
      className="relative isolate min-h-screen space-y-6 overflow-hidden bg-[#05161A] pb-16 sm:space-y-10"
      aria-busy="true"
      aria-label="Loading page"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-16 -z-10 h-72 w-72 rounded-full bg-[#0F969C]/20 blur-[100px] sm:h-96 sm:w-96 sm:blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-[40%] -z-10 h-72 w-72 rounded-full bg-[#35D5D0]/15 blur-[100px] sm:h-96 sm:w-96 sm:blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-56 w-[30rem] -translate-x-1/2 rounded-full bg-[#6DE8E3]/10 blur-[110px]"
      />

      {/* Hero Skeleton */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
          <div className="space-y-5">
            {/* Badge */}
            <div
              className={`h-8 w-44 rounded-full border border-[#35D5D0]/20 sm:w-52 ${bone}`}
            />

            {/* Heading */}
            <div className="space-y-3 pt-1">
              <div className={`h-10 w-full max-w-lg rounded-xl sm:h-12 ${bone}`} />
              <div className={`h-10 w-4/5 rounded-xl sm:h-12 ${bone}`} />
              <div className={`h-10 w-2/3 rounded-xl sm:h-12 ${bone}`} />
            </div>

            {/* Paragraph */}
            <div className="space-y-2.5 pt-2">
              <div className={`h-4 w-full max-w-md rounded-full ${bone}`} />
              <div className={`h-4 w-11/12 max-w-md rounded-full ${bone}`} />
              <div className={`h-4 w-3/4 max-w-sm rounded-full ${bone}`} />
            </div>

            {/* Search bar */}
            <div className="flex max-w-xl flex-col gap-2 rounded-2xl border border-white/10 bg-[#072E33]/60 p-2 backdrop-blur sm:flex-row sm:items-center">
              <div className={`h-12 flex-1 rounded-xl ${bone}`} />
              <div className="h-12 w-full animate-pulse rounded-xl bg-gradient-to-r from-[#0F969C]/70 to-[#35D5D0]/60 sm:w-40" />
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((tag) => (
                <div
                  key={tag}
                  className={`h-7 w-16 rounded-full border border-white/5 sm:w-20 ${bone}`}
                />
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto flex h-72 w-full max-w-[540px] items-center justify-center sm:h-[26rem]">
            <div className="absolute h-60 w-60 rounded-full bg-[#0F969C]/20 blur-[80px]" />
            <div className="absolute h-60 w-60 animate-pulse rounded-full border border-dashed border-[#35D5D0]/20 sm:h-80 sm:w-80" />
            <div className="absolute h-44 w-44 animate-pulse rounded-full border border-[#35D5D0]/15 sm:h-60 sm:w-60" />
            <div className="h-32 w-32 animate-pulse rounded-full border border-[#35D5D0]/25 bg-gradient-to-br from-[#0F969C]/40 to-[#072E33]/90 sm:h-44 sm:w-44" />

            <div className="absolute right-2 top-2 hidden h-28 w-40 animate-pulse rounded-2xl border border-white/10 bg-[#0A3A40]/70 sm:block" />
            <div className="absolute bottom-4 left-2 hidden h-24 w-40 animate-pulse rounded-2xl border border-white/10 bg-[#0A3A40]/70 sm:block" />
          </div>
        </div>
      </section>

      {/* Product Sections Skeleton */}
      {[1, 2].map((section) => (
        <section
          key={section}
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
        >
          <div className="mb-8 space-y-3">
            <div className={`h-6 w-28 rounded-full ${bone}`} />
            <div className={`h-8 w-56 rounded-lg sm:w-64 ${bone}`} />
            <div className={`h-4 w-80 max-w-full rounded-full ${bone}`} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className={card}>
                <div className="aspect-square animate-pulse bg-gradient-to-br from-[#0C7075]/40 to-[#0C7075]/10" />
                <div className="space-y-3 p-3 sm:p-4">
                  <div className={`h-3 w-1/3 rounded-full ${bone}`} />
                  <div className={`h-4 w-3/4 rounded-full ${bone}`} />
                  <div className={`h-4 w-1/2 rounded-full ${bone}`} />
                  <div className="flex items-center justify-between pt-1">
                    <div className={`h-6 w-1/3 rounded-lg ${bone}`} />
                    <div className="h-8 w-8 animate-pulse rounded-full bg-[#35D5D0]/15" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Other Sections Skeleton */}
      {[1, 2, 3, 4].map((section) => (
        <section
          key={section}
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        >
          <div className="mx-auto mb-10 flex max-w-xl flex-col items-center gap-3">
            <div className={`h-7 w-40 rounded-full ${bone}`} />
            <div className={`h-8 w-60 rounded-lg sm:w-72 ${bone}`} />
            <div className="h-1 w-16 animate-pulse rounded-full bg-[#35D5D0]/30" />
          </div>

          <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className={`${card} h-56 p-5 sm:h-60 sm:p-6 ${
                  item === 3 ? "hidden lg:block" : ""
                } ${item === 2 ? "hidden min-[560px]:block" : ""}`}
              >
                <div className="h-12 w-12 animate-pulse rounded-xl bg-[#35D5D0]/15" />
                <div className="mt-8 space-y-3">
                  <div className={`h-5 w-2/3 rounded-full ${bone}`} />
                  <div className={`h-4 w-full rounded-full ${bone}`} />
                  <div className={`h-4 w-4/5 rounded-full ${bone}`} />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
