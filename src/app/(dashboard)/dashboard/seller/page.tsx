"use client";

import { useEffect, useState } from "react";
import {
  Package,
  CheckCircle2,
  Clock,
  XCircle,
  DollarSign,
  TrendingUp,
  Star,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface ISellerDashboardStats {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  totalSales: number;
  grossEarnings: number;
  totalCommission: number;
  netEarnings: number;
  averageRating: number | null;
}

interface IMonthlySales {
  month: string;
  sales: number;
  earnings: number;
}

interface IBestSellingProduct {
  productId: string;
  productName: string;
  thumbnailImage: string;
  totalSold: number;
  totalRevenue: number;
}

interface ISellerDashboardData {
  stats: ISellerDashboardStats;
  monthlySales: IMonthlySales[];
  bestSellingProducts: IBestSellingProduct[];
}

interface IApiResponse {
  success: boolean;
  message: string;
  data: ISellerDashboardData;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const formatMonth = (month: string) => {
  const date = new Date(`${month}-01T00:00:00`);
  return date.toLocaleDateString("en-US", { month: "short" });
};

// Visual accents per stat card (styling only)
const statAccents: Record<
  string,
  { icon: string; box: string; glow: string; hover: string }
> = {
  default: {
    icon: "text-[#35D5D0]",
    box: "border-[#35D5D0]/25 bg-[#35D5D0]/10",
    glow: "bg-[#35D5D0]/10",
    hover: "hover:border-[#35D5D0]/40 hover:shadow-[#35D5D0]/10",
  },
  "Approved Products": {
    icon: "text-emerald-400",
    box: "border-emerald-400/25 bg-emerald-400/10",
    glow: "bg-emerald-400/10",
    hover: "hover:border-emerald-400/40 hover:shadow-emerald-500/10",
  },
  "Pending Products": {
    icon: "text-yellow-400",
    box: "border-yellow-400/25 bg-yellow-400/10",
    glow: "bg-yellow-400/10",
    hover: "hover:border-yellow-400/40 hover:shadow-yellow-500/10",
  },
  "Rejected Products": {
    icon: "text-red-400",
    box: "border-red-400/25 bg-red-400/10",
    glow: "bg-red-400/10",
    hover: "hover:border-red-400/40 hover:shadow-red-500/10",
  },
  "Average Product Rating": {
    icon: "text-amber-300",
    box: "border-amber-300/25 bg-amber-300/10",
    glow: "bg-amber-300/10",
    hover: "hover:border-amber-300/40 hover:shadow-amber-400/10",
  },
};

function MonthlyBarChart({
  data,
  valueKey,
  color,
  formatValue,
}: {
  data: IMonthlySales[];
  valueKey: "sales" | "earnings";
  color: string;
  formatValue: (value: number) => string;
}) {
  const maxValue = Math.max(
    ...data.map((item) => item[valueKey]),
    0
  );

  if (data.length === 0 || maxValue === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center text-center">
        <div className="rounded-full bg-[#35D5D0]/10 p-4 ring-1 ring-[#35D5D0]/30">
          <TrendingUp size={32} className="text-[#35D5D0]" />
        </div>
        <p className="mt-4 font-semibold text-[#F4FBFC]">
          No data available
        </p>
        <p className="mt-2 text-sm text-[#6DA5C0]">
          Your chart will appear here when you make sales.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex h-52 items-end gap-3 border-b border-white/10 pb-2 [background-image:linear-gradient(to_top,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:100%_25%]">
        {data.map((item) => {
          const value = item[valueKey];
          const height = (value / maxValue) * 100;

          return (
            <div
              key={item.month}
              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatMonth(item.month)}: ${formatValue(value)}`}
            >
              <span className="text-center text-xs font-medium text-[#6DA5C0] transition-colors duration-300 group-hover:text-[#F4FBFC]">
                {formatValue(value)}
              </span>

              <div className="flex h-full w-full items-end justify-center">
                <div
                  className="w-full max-w-12 rounded-t-lg opacity-90 transition-all duration-300 group-hover:opacity-100 group-hover:brightness-125"
                  style={{
                    height: `${Math.max(height, 4)}%`,
                    backgroundColor: color,
                    boxShadow: `0 0 22px ${color}40`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-3">
        {data.map((item) => (
          <p
            key={item.month}
            className="min-w-0 flex-1 text-center text-xs font-medium text-[#6DA5C0]"
          >
            {formatMonth(item.month)}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  const [dashboard, setDashboard] =
    useState<ISellerDashboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/seller/dashboard`, {
          method: "GET",
          credentials: "include",
        });

        const result: IApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load dashboard data."
          );
        }

        setDashboard(result.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [retry]);

  const stats = dashboard
    ? [
        {
          title: "Total Products",
          value: dashboard.stats.totalProducts.toString(),
          icon: Package,
        },
        {
          title: "Approved Products",
          value: dashboard.stats.approvedProducts.toString(),
          icon: CheckCircle2,
        },
        {
          title: "Pending Products",
          value: dashboard.stats.pendingProducts.toString(),
          icon: Clock,
        },
        {
          title: "Rejected Products",
          value: dashboard.stats.rejectedProducts.toString(),
          icon: XCircle,
        },
        {
          title: "Total Sales",
          value: dashboard.stats.totalSales.toString(),
          icon: TrendingUp,
        },
        {
          title: "Estimated Earnings",
          value: formatCurrency(dashboard.stats.netEarnings),
          icon: DollarSign,
        },
        {
          title: "Average Product Rating",
          value:
            dashboard.stats.averageRating !== null
              ? `${dashboard.stats.averageRating.toFixed(1)} / 5`
              : "N/A",
          icon: Star,
        },
      ]
    : [];

  return (
    <div className="space-y-10">
      {/* Page Heading */}
      <section>
        <p className="inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#35D5D0]" />
          Seller Dashboard
        </p>

        <h2 className="mt-4 font-[family-name:var(--font-archivo-black)] text-2xl text-[#F4FBFC] md:text-3xl">
          Seller{" "}
          <span className="bg-gradient-to-r from-[#35D5D0] via-[#6DE8E3] to-[#0F969C] bg-clip-text text-transparent">
            Overview
          </span>
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#6DA5C0]">
          Monitor your products, sales, and earnings.
        </p>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="flex min-h-80 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto w-fit rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
              <RefreshCw
                size={30}
                className="animate-spin text-[#35D5D0]"
              />
            </div>
            <p className="mt-5 text-sm text-[#6DA5C0]">
              Loading your dashboard...
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-500/10 to-[#072E33] p-8 text-center shadow-lg shadow-red-950/20">
          <p className="text-lg font-bold text-[#F4FBFC]">
            Failed to load dashboard
          </p>
          <p className="mt-2 text-sm text-red-400">{error}</p>

          <button
            onClick={() => setRetry((prev) => prev + 1)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-3 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#35D5D0]/30 active:scale-[0.98]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Dashboard Data */}
      {!loading && !error && dashboard && (
        <>
          {/* Statistics */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              const accent =
                statAccents[stat.title] || statAccents.default;

              return (
                <div
                  key={stat.title}
                  className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-5 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${accent.hover}`}
                >
                  <div
                    className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl ${accent.glow}`}
                  />

                  <div className="relative flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#6DA5C0]">
                      {stat.title}
                    </p>

                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${accent.box} ${accent.icon}`}
                    >
                      <Icon size={20} />
                    </div>
                  </div>

                  <h3 className="relative mt-5 break-words font-[family-name:var(--font-archivo-black)] text-2xl text-[#F4FBFC] md:text-3xl">
                    {stat.value}
                  </h3>

                  {stat.title === "Average Product Rating" &&
                    dashboard.stats.averageRating === null && (
                      <p className="relative mt-2 text-xs text-[#6DA5C0]">
                        No reviews yet
                      </p>
                    )}
                </div>
              );
            })}
          </section>

          {/* Earnings Summary */}
          <section className="grid gap-5 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20 transition-all duration-300 hover:border-[#35D5D0]/40">
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#35D5D0]/10 blur-2xl" />
              <p className="relative text-sm font-medium text-[#6DA5C0]">
                Gross Earnings
              </p>
              <h3 className="relative mt-3 bg-gradient-to-r from-[#35D5D0] to-[#6DE8E3] bg-clip-text font-[family-name:var(--font-archivo-black)] text-3xl text-transparent">
                {formatCurrency(dashboard.stats.grossEarnings)}
              </h3>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20 transition-all duration-300 hover:border-[#35D5D0]/40">
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#0F969C]/20 blur-2xl" />
              <p className="relative text-sm font-medium text-[#6DA5C0]">
                Platform Commission (10%)
              </p>
              <h3 className="relative mt-3 font-[family-name:var(--font-archivo-black)] text-3xl text-[#F4FBFC]">
                {formatCurrency(dashboard.stats.totalCommission)}
              </h3>
            </div>
          </section>

          {/* Monthly Sales & Earnings */}
          <section className="grid gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
              <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                Monthly Sales
              </h3>

              <MonthlyBarChart
                data={dashboard.monthlySales}
                valueKey="sales"
                color="#0F969C"
                formatValue={(value) => value.toString()}
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
              <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                Monthly Earnings
              </h3>

              <MonthlyBarChart
                data={dashboard.monthlySales}
                valueKey="earnings"
                color="#35D5D0"
                formatValue={formatCurrency}
              />
            </div>
          </section>

          {/* Best Selling Products */}
          <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
            <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
              <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
              Best-Selling Products
            </h3>

            {dashboard.bestSellingProducts.length === 0 ? (
              <div className="flex min-h-48 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-[#35D5D0]/10 p-4 ring-1 ring-[#35D5D0]/30">
                  <Package size={32} className="text-[#35D5D0]" />
                </div>
                <p className="mt-4 font-semibold text-[#F4FBFC]">
                  No products to display
                </p>
                <p className="mt-2 text-sm text-[#6DA5C0]">
                  Your best-selling products will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {dashboard.bestSellingProducts.map((product) => (
                  <div
                    key={product.productId}
                    className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#35D5D0]/40 hover:bg-white/[0.05] sm:flex-row sm:items-center"
                  >
                    <div
                      className="h-20 w-full shrink-0 rounded-xl bg-[#0C7075] bg-cover bg-center shadow-md shadow-black/30 ring-1 ring-[#35D5D0]/15 sm:h-16 sm:w-24"
                      style={{
                        backgroundImage: `url("${product.thumbnailImage}")`,
                      }}
                      role="img"
                      aria-label={product.productName}
                    />

                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold tracking-tight text-[#F4FBFC]">
                        {product.productName}
                      </h4>

                      <p className="mt-2 inline-block rounded-full bg-[#35D5D0]/10 px-3 py-1 text-xs font-medium text-[#35D5D0] ring-1 ring-[#35D5D0]/20">
                        {product.totalSold}{" "}
                        {product.totalSold === 1 ? "sale" : "sales"}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#6DA5C0]">
                        Total Revenue
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-[#35D5D0]">
                        {formatCurrency(product.totalRevenue)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
