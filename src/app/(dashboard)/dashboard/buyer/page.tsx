"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Download,
  DollarSign,
  Package,
  ShoppingBag,
  Star,
} from "lucide-react";


interface IOrderItem {
  productId: string;
  productName: string;
  thumbnailImage: string;
  price: number;
  quantity: number;
}

interface IOrder {
  _id: string;
  orderId: string;
  items: IOrderItem[];
  totalAmount: number;
  paymentStatus: string;
  createdAt: string;
}

interface IReview {
  _id: string;
  status: "published" | "removed";
}

interface IDownloadHistory {
  _id: string;
  productId: string;
  productName: string;
  thumbnailImage: string;
  accessedAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

// Small thumbnail with fallback icon
function Thumb({ src, alt }: { src?: string; alt: string }) {
  return (
    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#294D61]/70 bg-[#0C7075]/20">
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="56px"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Package size={22} className="text-[#35D5D0]/60" />
        </div>
      )}
    </div>
  );
}

// Section title with the teal bar
function PanelHeader({
  title,
  badge,
}: {
  title: string;
  badge: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
        <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
        {title}
      </h2>

      <span className="rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0]">
        {badge}
      </span>
    </div>
  );
}

function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="mt-6 space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-xl border border-[#294D61]/60 bg-[#05161A]/60 p-4"
        >
          <div className="h-14 w-14 animate-pulse rounded-xl bg-[#294D61]/50" />
          <div className="flex-1 space-y-2.5">
            <div className="h-4 w-1/3 animate-pulse rounded bg-[#294D61]/50" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
          </div>
          <div className="h-5 w-16 animate-pulse rounded bg-[#294D61]/40" />
        </div>
      ))}
    </div>
  );
}

export default function BuyerDashboardPage() {

  const [orders, setOrders] = useState<IOrder[]>([]);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [downloads, setDownloads] = useState<IDownloadHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [ordersResponse, reviewsResponse, downloadsResponse] =
          await Promise.all([
            fetch(`${API_URL}/orders/my-orders`, {
              credentials: "include",
            }),
            fetch(`${API_URL}/reviews/my-reviews`, {
              credentials: "include",
            }),
            fetch(`${API_URL}/products/download-history`, {
              credentials: "include",
            }),
          ]);

        if (
          !ordersResponse.ok ||
          !reviewsResponse.ok ||
          !downloadsResponse.ok
        ) {
          throw new Error("Failed to load dashboard data.");
        }

        const [ordersResult, reviewsResult, downloadsResult] =
          await Promise.all([
            ordersResponse.json(),
            reviewsResponse.json(),
            downloadsResponse.json(),
          ]);

        if (
          !ordersResult.success ||
          !reviewsResult.success ||
          !downloadsResult.success
        ) {
          throw new Error("Unable to retrieve dashboard information.");
        }

        setOrders(ordersResult.data || []);
        setReviews(reviewsResult.data || []);
        setDownloads(downloadsResult.data || []);
      } catch (error) {
        console.error("Buyer Dashboard Error:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid"
  );

  const totalPurchases = paidOrders.length;

  const totalAmountSpent = paidOrders.reduce(
    (total, order) => total + order.totalAmount,
    0
  );

  const downloadableProducts = paidOrders.reduce(
    (total, order) =>
      total +
      order.items.reduce(
        (itemTotal, item) => itemTotal + item.quantity,
        0
      ),
    0
  );

  const totalReviews = reviews.filter(
    (review) => review.status === "published"
  ).length;

  const stats = [
    {
      title: "Total Purchases",
      value: totalPurchases.toString(),
      description: "Successfully completed purchases",
      icon: ShoppingBag,
    },
    {
      title: "Total Amount Spent",
      value: `$${totalAmountSpent.toFixed(2)}`,
      description: "Total spending on purchases",
      icon: DollarSign,
    },
    {
      title: "Downloadable Products",
      value: downloadableProducts.toString(),
      description: "Purchased product quantities",
      icon: Download,
    },
    {
      title: "Total Reviews",
      value: totalReviews.toString(),
      description: "Published product reviews",
      icon: Star,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Dashboard Overview */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="flex items-center gap-3 font-(family-name:--font-archivo-black) text-xl text-[#F4FBFC] md:text-2xl">
          <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
          Dashboard Overview
        </h2>
        <p className="mt-2 pl-4 text-sm text-[#6DA5C0]">
          Track your shopping activity at a glance.
        </p>
      </motion.section>

      {/* Statistics */}
      {loading ? (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 p-6"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-28 animate-pulse rounded bg-[#294D61]/50" />
                <div className="h-11 w-11 animate-pulse rounded-xl bg-[#294D61]/40" />
              </div>
              <div className="mt-5 h-9 w-20 animate-pulse rounded bg-[#294D61]/50" />
              <div className="mt-3 h-3 w-36 animate-pulse rounded bg-[#294D61]/30" />
            </div>
          ))}
        </section>
      ) : error ? (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300">
          <AlertCircle size={20} className="shrink-0" />
          {error}
        </div>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                whileHover={{ y: -5 }}
                className="group relative overflow-hidden rounded-2xl border border-[#294D61]/70 bg-gradient-to-br from-[#0A3A40]/70 to-[#072E33] p-6 shadow-lg shadow-black/20 transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_50px_-15px_rgba(53,213,208,0.3)]"
              >
                {/* Top shine line */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                {/* Corner glow */}
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#35D5D0]/0 blur-[40px] transition-all duration-500 group-hover:bg-[#35D5D0]/20" />

                <div className="relative flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-[#A5C1C9]">
                    {stat.title}
                  </p>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#35D5D0]/20 bg-[#35D5D0]/10 text-[#35D5D0] transition-transform duration-300 group-hover:scale-110">
                    <Icon size={20} />
                  </div>
                </div>

                <h3 className="relative mt-4 bg-gradient-to-r from-[#F4FBFC] to-[#B5FFFB] bg-clip-text font-(family-name:--font-archivo-black) text-3xl text-transparent">
                  {stat.value}
                </h3>

                <p className="relative mt-2 text-xs text-[#6DA5C0]">
                  {stat.description}
                </p>
              </motion.div>
            );
          })}
        </section>
      )}

      {/* Recent Purchases */}
      <motion.section
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl border border-[#294D61]/70 bg-[#072E33]/80 p-6 shadow-lg shadow-black/20"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/40 to-transparent" />

        <PanelHeader title="Recent Purchases" badge="Latest Activity" />

        {loading ? (
          <ListSkeleton />
        ) : error ? (
          <div className="mt-6 flex min-h-48 flex-col items-center justify-center text-center">
            <AlertCircle size={28} className="mb-3 text-red-400" />
            <p className="text-sm text-red-400">
              Unable to load recent purchases.
            </p>
          </div>
        ) : paidOrders.length === 0 ? (
          <div className="mt-6 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-[#294D61] bg-[#05161A]/40 px-4 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
              <ShoppingBag size={26} className="text-[#35D5D0]" />
            </div>

            <p className="text-base font-semibold text-[#F4FBFC]">
              No purchases yet
            </p>

            <p className="mt-2 text-sm text-[#6DA5C0]">
              Your recent purchases will appear here.
            </p>

            <Link
              href="/products"
              className="group mt-5 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-5 py-2 text-sm font-semibold text-[#35D5D0] transition-all duration-300 hover:border-[#35D5D0]/60 hover:bg-[#35D5D0]/20"
            >
              Browse Products
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {paidOrders.slice(0, 5).map((order, index) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-[#294D61]/60 bg-[#05161A]/60 p-4 transition-all duration-300 hover:border-[#35D5D0]/40 hover:bg-[#35D5D0]/5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative">
                    <Thumb
                      src={order.items[0]?.thumbnailImage}
                      alt={order.items[0]?.productName || "Order item"}
                    />

                    {order.items.length > 1 && (
                      <span className="absolute -bottom-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-[#072E33] bg-[#35D5D0] px-1 text-[10px] font-extrabold text-[#05161A]">
                        +{order.items.length - 1}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#F4FBFC] transition-colors group-hover:text-[#35D5D0]">
                      Order #{order.orderId}
                    </p>

                    <p className="mt-1 line-clamp-1 text-xs text-[#A5C1C9]">
                      {order.items.map((item) => item.productName).join(", ")}
                    </p>

                    <p className="mt-1.5 text-xs text-[#6DA5C0]">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5">
                  <p className="text-lg font-extrabold text-[#35D5D0]">
                    ${order.totalAmount.toFixed(2)}
                  </p>

                  <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-0.5 text-[11px] font-semibold text-emerald-300">
                    Paid
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Recently Accessed Downloads */}
      <motion.section
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl border border-[#294D61]/70 bg-[#072E33]/80 p-6 shadow-lg shadow-black/20"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/40 to-transparent" />

        <PanelHeader
          title="Recently Accessed Downloads"
          badge="Download History"
        />

        {loading ? (
          <ListSkeleton rows={2} />
        ) : error ? (
          <div className="mt-6 flex min-h-40 flex-col items-center justify-center text-center">
            <AlertCircle size={28} className="mb-3 text-red-400" />
            <p className="text-sm text-red-400">
              Unable to load download history.
            </p>
          </div>
        ) : downloads.length === 0 ? (
          <div className="mt-6 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[#294D61] bg-[#05161A]/40 px-4 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
              <Download size={26} className="text-[#35D5D0]" />
            </div>

            <p className="text-base font-semibold text-[#F4FBFC]">
              No downloads yet
            </p>

            <p className="mt-2 text-sm text-[#6DA5C0]">
              Your accessed downloads will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {downloads.slice(0, 5).map((download, index) => (
              <motion.div
                key={download._id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="group flex flex-col justify-between gap-4 rounded-xl border border-[#294D61]/60 bg-[#05161A]/60 p-4 transition-all duration-300 hover:border-[#35D5D0]/40 hover:bg-[#35D5D0]/5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <Thumb
                    src={download.thumbnailImage}
                    alt={download.productName}
                  />

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#F4FBFC] transition-colors group-hover:text-[#35D5D0]">
                      {download.productName}
                    </p>

                    <p className="mt-1.5 text-xs text-[#6DA5C0]">
                      Accessed on {formatDate(download.accessedAt)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0]">
                  <Download size={13} />
                  Downloaded
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>

    </div>
  );
}