
const stats = [
  {
    title: "Total Orders",
    value: "0",
    description: "All your orders",
  },
  {
    title: "Pending Orders",
    value: "0",
    description: "Orders awaiting delivery",
  },
  {
    title: "Wishlist Items",
    value: "0",
    description: "Saved products",
  },
];

export default function BuyerDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Dashboard Overview */}
      <section>
        <h2 className="font-(family-name:--font-archivo-black) text-xl text-[#F4FBFC] md:text-2xl">
          Dashboard Overview
        </h2>
        <p className="mt-2 text-sm text-[#6DA5C0]">
          Track your shopping activity at a glance.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6 transition hover:border-[#0F969C]/60"
          >
            <p className="text-sm font-medium text-[#6DA5C0]">
              {stat.title}
            </p>

            <h3 className="mt-4 font-(family-name:--font-archivo-black) text-3xl text-[#F4FBFC]">
              {stat.value}
            </h3>

            <p className="mt-2 text-xs text-[#6DA5C0]">
              {stat.description}
            </p>
          </div>
        ))}
      </section>

      {/* Recent Orders */}
      <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
            Recent Orders
          </h2>

          <span className="text-xs font-medium text-[#35D5D0]">
            Latest Activity
          </span>
        </div>

        <div className="flex min-h-48 flex-col items-center justify-center text-center">
          <p className="text-base font-semibold text-[#F4FBFC]">
            No orders yet
          </p>

          <p className="mt-2 text-sm text-[#6DA5C0]">
            Your recent purchases will appear here.
          </p>
        </div>
      </section>
    </div>
  );
}