
import {
  Package,
  CheckCircle2,
  Clock,
  XCircle,
  DollarSign,
  TrendingUp,
  Star,
} from "lucide-react";

const stats = [
  {
    title: "Total Products",
    icon: Package,
  },
  {
    title: "Approved Products",
    icon: CheckCircle2,
  },
  {
    title: "Pending Products",
    icon: Clock,
  },
  {
    title: "Rejected Products",
    icon: XCircle,
  },
  {
    title: "Total Sales",
    icon: TrendingUp,
  },
  {
    title: "Estimated Earnings",
    icon: DollarSign,
  },
  {
    title: "Average Product Rating",
    icon: Star,
  },
];

export default function SellerDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <section>
        <h2 className="font-[family-name:var(--font-archivo-black)] text-xl text-[#F4FBFC] md:text-2xl">
          Seller Overview
        </h2>
        <p className="mt-2 text-sm text-[#6DA5C0]">
          Monitor your products, sales, and earnings.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5 transition duration-300 hover:border-[#0F969C]/60"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6DA5C0]">
                  {stat.title}
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#0F969C]/30 bg-[#0F969C]/10 text-[#35D5D0]">
                  <Icon size={20} />
                </div>
              </div>

              <h3 className="mt-5 font-[family-name:var(--font-archivo-black)] text-3xl text-[#F4FBFC]">
                —
              </h3>
            </div>
          );
        })}
      </section>

      {/* Monthly Sales & Earnings */}
      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
          <h3 className="font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
            Monthly Sales
          </h3>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <TrendingUp size={35} className="text-[#0F969C]" />
            <p className="mt-4 font-semibold text-[#F4FBFC]">
              No sales data available
            </p>
            <p className="mt-2 text-sm text-[#6DA5C0]">
              Your monthly sales chart will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
          <h3 className="font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
            Monthly Earnings
          </h3>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <DollarSign size={35} className="text-[#0F969C]" />
            <p className="mt-4 font-semibold text-[#F4FBFC]">
              No earnings data available
            </p>
            <p className="mt-2 text-sm text-[#6DA5C0]">
              Your monthly earnings chart will appear here.
            </p>
          </div>
        </div>
      </section>

      {/* Best Selling Products */}
      <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
        <h3 className="font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
          Best-Selling Products
        </h3>

        <div className="flex min-h-48 flex-col items-center justify-center text-center">
          <Package size={35} className="text-[#0F969C]" />
          <p className="mt-4 font-semibold text-[#F4FBFC]">
            No products to display
          </p>
          <p className="mt-2 text-sm text-[#6DA5C0]">
            Your best-selling products will appear here.
          </p>
        </div>
      </section>
    </div>
  );
}