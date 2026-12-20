
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Package,
  Search,
  RefreshCw,
  Loader2,
  AlertCircle,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface ISellerSale {
  orderId: string;
  productId: string;
  productName: string;
  thumbnailImage: string;
  purchaseDate: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

interface IApiResponse {
  success: boolean;
  message: string;
  data: ISellerSale[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SellerOrdersPage() {
  const { data: session } = authClient.useSession();

  const [sales, setSales] = useState<ISellerSale[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSales = async () => {
    try {
      setLoading(true);
      setError("");

      const token = session?.session?.token;

      const response = await fetch(`${API_URL}/seller/sales`, {
        method: "GET",
        credentials: "include",
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      });

      const result: IApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load orders.");
      }

      setSales(Array.isArray(result.data) ? result.data : []);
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

  useEffect(() => {
    if (!session) return;

    let isActive = true;

    const loadSales = async () => {
      try {
        setError("");

        const token = session.session?.token;

        const response = await fetch(`${API_URL}/seller/sales`, {
          method: "GET",
          credentials: "include",
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        });

        const result: IApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load orders.");
        }

        if (isActive) {
          setSales(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadSales();

    return () => {
      isActive = false;
    };
  }, [session]);

  const filteredSales = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) return sales;

    return sales.filter(
      (sale) =>
        sale.orderId.toLowerCase().includes(search) ||
        sale.productName.toLowerCase().includes(search)
    );
  }, [sales, searchTerm]);

  const totalRevenue = useMemo(
    () => sales.reduce((total, sale) => total + sale.grossSale, 0),
    [sales]
  );

  const totalEarnings = useMemo(
    () => sales.reduce((total, sale) => total + sale.netEarnings, 0),
    [sales]
  );

  const totalItemsSold = useMemo(
    () => sales.reduce((total, sale) => total + sale.quantity, 0),
    [sales]
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  if (loading && !sales.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2
          size={32}
          className="animate-spin text-[#35D5D0]"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05161A] px-4 py-8 text-[#F4FBFC] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-(family-name:--font-archivo-black) text-2xl sm:text-3xl">
              My Orders
            </h1>

            <p className="mt-2 text-sm text-[#6DA5C0]">
              Track your product sales and earnings.
            </p>
          </div>

          <button
            onClick={fetchSales}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#294D61] bg-[#072E33] px-4 py-3 text-sm font-semibold text-[#B8D1D8] transition hover:border-[#0F969C] hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#0F969C]/15 p-3 text-[#35D5D0]">
                <ShoppingBag size={22} />
              </div>
              <p className="text-sm text-[#6DA5C0]">
                Total Items Sold
              </p>
            </div>

            <p className="mt-5 text-3xl font-bold">
              {totalItemsSold}
            </p>
          </div>

          <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#0F969C]/15 p-3 text-[#35D5D0]">
                <DollarSign size={22} />
              </div>
              <p className="text-sm text-[#6DA5C0]">
                Gross Sales
              </p>
            </div>

            <p className="mt-5 text-3xl font-bold">
              {formatCurrency(totalRevenue)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#0F969C]/15 p-3 text-[#35D5D0]">
                <TrendingUp size={22} />
              </div>
              <p className="text-sm text-[#6DA5C0]">
                Net Earnings
              </p>
            </div>

            <p className="mt-5 text-3xl font-bold text-[#35D5D0]">
              {formatCurrency(totalEarnings)}
            </p>
            <p className="mt-2 text-xs text-[#6DA5C0]">
              After 10% platform commission
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by order ID or product name..."
            className="w-full rounded-xl border border-[#294D61] bg-[#072E33] py-3 pl-12 pr-4 text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0] focus:border-[#0F969C]"
          />
        </div>

        {/* Orders */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              Sales History
            </h2>

            <span className="text-sm text-[#6DA5C0]">
              {filteredSales.length} records
            </span>
          </div>

          {loading && sales.length > 0 && (
            <p className="mb-4 text-sm text-[#6DA5C0]">
              Updating sales...
            </p>
          )}

          {!filteredSales.length ? (
            <div className="rounded-2xl border border-dashed border-[#294D61] bg-[#072E33]/50 px-6 py-16 text-center">
              <Package
                size={36}
                className="mx-auto mb-4 text-[#0F969C]"
              />

              <h3 className="text-lg font-semibold">
                {sales.length
                  ? "No matching orders found"
                  : "No sales yet"}
              </h3>

              <p className="mt-2 text-sm text-[#6DA5C0]">
                {sales.length
                  ? "Try searching with another order ID or product name."
                  : "Your successful product sales will appear here."}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#294D61] bg-[#072E33]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="border-b border-[#294D61] bg-[#05161A]/60 text-xs uppercase tracking-wider text-[#6DA5C0]">
                    <tr>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Order ID</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Quantity</th>
                      <th className="px-5 py-4">Gross Sale</th>
                      <th className="px-5 py-4">Commission</th>
                      <th className="px-5 py-4">Net Earnings</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#294D61]">
                    {filteredSales.map((sale, index) => (
                      <tr
                        key={`${sale.orderId}-${sale.productId}-${index}`}
                        className="transition hover:bg-[#0C7075]/10"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#294D61] bg-[#05161A]">
                              {sale.thumbnailImage ? (
                                <Image
                                  src={sale.thumbnailImage}
                                  alt={sale.productName}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : (
                                <Package
                                  size={20}
                                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#6DA5C0]"
                                />
                              )}
                            </div>

                            <span className="max-w-[180px] font-semibold text-[#F4FBFC]">
                              {sale.productName}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-mono text-xs text-[#6DA5C0]">
                          {sale.orderId}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-[#B8D1D8]">
                            <CalendarDays
                              size={15}
                              className="text-[#6DA5C0]"
                            />
                            {formatDate(sale.purchaseDate)}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-[#B8D1D8]">
                          {sale.quantity}
                        </td>

                        <td className="px-5 py-4 font-medium">
                          {formatCurrency(sale.grossSale)}
                        </td>

                        <td className="px-5 py-4 text-red-300">
                          -{formatCurrency(sale.commission)}
                        </td>

                        <td className="px-5 py-4 font-semibold text-[#35D5D0]">
                          {formatCurrency(sale.netEarnings)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
