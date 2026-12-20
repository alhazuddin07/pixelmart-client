
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserRound,
  Package,
  Clock,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  RefreshCw,
  BarChart3,
  PieChart,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface IOverview {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingApprovals: number;
  pendingProducts: number;
  pendingApplications: number;
  totalOrders: number;
  grossRevenue: number;
}

interface IMonthlyStat {
  month: string;
  sales: number;
  revenue: number;
}

interface IRegistrationStat {
  month: string;
  users: number;
}

interface ICategoryStat {
  categoryId: string;
  categoryName: string;
  totalProducts: number;
}

interface IAdminDashboardData {
  overview: IOverview;
  monthlyStats: IMonthlyStat[];
  registrationStats: IRegistrationStat[];
  categoryStats: ICategoryStat[];
}

interface IApiResponse {
  success: boolean;
  message: string;
  data: IAdminDashboardData;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const formatMonth = (month: string) => {
  const date = new Date(`${month}-01T00:00:00`);

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};

function MonthlyBarChart({
  data,
  valueKey,
  color,
  formatValue,
  emptyMessage,
}: {
  data: IMonthlyStat[];
  valueKey: "sales" | "revenue";
  color: string;
  formatValue: (value: number) => string;
  emptyMessage: string;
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
          {emptyMessage}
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
              <span className="text-center text-xs font-medium text-[#6DA5C0] transition-colors group-hover:text-[#F4FBFC]">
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

function RegistrationChart({
  data,
}: {
  data: IRegistrationStat[];
}) {
  const maxValue = Math.max(
    ...data.map((item) => item.users),
    0
  );

  if (data.length === 0 || maxValue === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center text-center">
        <Users size={32} className="text-[#35D5D0]" />

        <p className="mt-4 font-semibold text-[#F4FBFC]">
          No registration data
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex h-52 items-end gap-3 border-b border-white/10 pb-2 [background-image:linear-gradient(to_top,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:100%_25%]">
        {data.map((item) => {
          const height = (item.users / maxValue) * 100;

          return (
            <div
              key={item.month}
              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatMonth(item.month)}: ${item.users} users`}
            >
              <span className="text-xs font-medium text-[#6DA5C0] group-hover:text-[#F4FBFC]">
                {item.users}
              </span>

              <div className="flex h-full w-full items-end justify-center">
                <div
                  className="w-full max-w-12 rounded-t-lg bg-[#35D5D0] opacity-90 shadow-[0_0_22px_rgba(53,213,208,0.25)] transition-all duration-300 group-hover:brightness-125"
                  style={{
                    height: `${Math.max(height, 4)}%`,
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

function CategoryDistribution({
  data,
}: {
  data: ICategoryStat[];
}) {
  const totalProducts = data.reduce(
    (total, category) => total + category.totalProducts,
    0
  );

  if (data.length === 0) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center text-center">
        <PieChart size={32} className="text-[#35D5D0]" />

        <p className="mt-4 font-semibold text-[#F4FBFC]">
          No categories available
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      {data.map((category) => {
        const percentage =
          totalProducts > 0
            ? (category.totalProducts / totalProducts) * 100
            : 0;

        return (
          <div key={category.categoryId}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="truncate text-sm font-medium text-[#F4FBFC]">
                {category.categoryName}
              </p>

              <p className="shrink-0 text-xs font-semibold text-[#6DA5C0]">
                {category.totalProducts}{" "}
                ({percentage.toFixed(1)}%)
              </p>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-[#05161A]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F969C] to-[#35D5D0] transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}

      <div className="border-t border-white/10 pt-4">
        <p className="text-sm text-[#6DA5C0]">
          Total categorized products
        </p>

        <p className="mt-1 font-[family-name:var(--font-archivo-black)] text-2xl text-[#35D5D0]">
          {totalProducts}
        </p>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] =
    useState<IAdminDashboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/admin/dashboard`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const result: IApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load admin dashboard."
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
          title: "Total Users",
          value: dashboard.overview.totalUsers.toString(),
          icon: Users,
          color: "default",
        },
        {
          title: "Total Sellers",
          value: dashboard.overview.totalSellers.toString(),
          icon: UserCheck,
          color: "default",
        },
        {
          title: "Total Buyers",
          value: dashboard.overview.totalBuyers.toString(),
          icon: UserRound,
          color: "default",
        },
        {
          title: "Total Products",
          value: dashboard.overview.totalProducts.toString(),
          icon: Package,
          color: "default",
        },
        {
          title: "Pending Approvals",
          value: dashboard.overview.pendingApprovals.toString(),
          icon: Clock,
          color: "warning",
        },
        {
          title: "Total Orders",
          value: dashboard.overview.totalOrders.toString(),
          icon: ShoppingCart,
          color: "default",
        },
        {
          title: "Gross Revenue",
          value: formatCurrency(
            dashboard.overview.grossRevenue
          ),
          icon: DollarSign,
          color: "revenue",
        },
      ]
    : [];

  return (
    <div className="space-y-10">
      {/* Page Heading */}
      <section>
        <p className="inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#35D5D0]" />
          Admin Dashboard
        </p>

        <h2 className="mt-4 font-[family-name:var(--font-archivo-black)] text-2xl text-[#F4FBFC] md:text-3xl">
          Admin{" "}
          <span className="bg-gradient-to-r from-[#35D5D0] via-[#6DE8E3] to-[#0F969C] bg-clip-text text-transparent">
            Overview
          </span>
        </h2>

        <p className="mt-3 text-sm leading-6 text-[#6DA5C0]">
          Monitor users, products, orders, and platform performance.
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
              Loading admin dashboard...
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

          <p className="mt-2 text-sm text-red-400">
            {error}
          </p>

          <button
            onClick={() => setRetry((prev) => prev + 1)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-3 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Dashboard Data */}
      {!loading && !error && dashboard && (
        <>
          {/* Statistics Cards */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              const accent =
                stat.color === "warning"
                  ? {
                      icon: "text-yellow-400",
                      box: "border-yellow-400/25 bg-yellow-400/10",
                      glow: "bg-yellow-400/10",
                      hover: "hover:border-yellow-400/40",
                    }
                  : stat.color === "revenue"
                    ? {
                        icon: "text-[#35D5D0]",
                        box: "border-[#35D5D0]/25 bg-[#35D5D0]/10",
                        glow: "bg-[#35D5D0]/10",
                        hover: "hover:border-[#35D5D0]/40",
                      }
                    : {
                        icon: "text-[#35D5D0]",
                        box: "border-[#35D5D0]/25 bg-[#35D5D0]/10",
                        glow: "bg-[#35D5D0]/10",
                        hover: "hover:border-[#35D5D0]/40",
                      };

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
                </div>
              );
            })}
          </section>

          {/* Monthly Statistics */}
          <section className="grid gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
              <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                Monthly Sales
              </h3>

              <MonthlyBarChart
                data={dashboard.monthlyStats}
                valueKey="sales"
                color="#0F969C"
                formatValue={(value) => value.toString()}
                emptyMessage="Sales statistics will appear here."
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
              <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                Monthly Revenue
              </h3>

              <MonthlyBarChart
                data={dashboard.monthlyStats}
                valueKey="revenue"
                color="#35D5D0"
                formatValue={formatCurrency}
                emptyMessage="Revenue statistics will appear here."
              />
            </div>
          </section>

          {/* Registration & Category Statistics */}
          <section className="grid gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
              <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                User Registration Statistics
              </h3>

              <RegistrationChart
                data={dashboard.registrationStats}
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
              <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                Product Category Distribution
              </h3>

              <CategoryDistribution
                data={dashboard.categoryStats}
              />
            </div>
          </section>

          {/* Approval Summary */}
          <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
            <h3 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
              <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
              Pending Approval Summary
            </h3>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-yellow-400/20 bg-yellow-400/5 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#6DA5C0]">
                    Pending Products
                  </p>
                  <Package size={20} className="text-yellow-400" />
                </div>

                <p className="mt-3 font-[family-name:var(--font-archivo-black)] text-3xl text-[#F4FBFC]">
                  {dashboard.overview.pendingProducts}
                </p>
              </div>

              <div className="rounded-xl border border-yellow-400/20 bg-yellow-400/5 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#6DA5C0]">
                    Pending Seller Applications
                  </p>
                  <UserCheck size={20} className="text-yellow-400" />
                </div>

                <p className="mt-3 font-[family-name:var(--font-archivo-black)] text-3xl text-[#F4FBFC]">
                  {dashboard.overview.pendingApplications}
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
