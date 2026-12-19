
"use client";

import { useEffect, useState } from "react";
import { toast } from "@/components/ui/toast";
import Image from "next/image";
import {
    CalendarDays,
    CheckCircle2,
    CreditCard,
    Package,
    ShoppingBag,
    Wallet,
} from "lucide-react";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface IOrderItem {
    productId: string;
    sellerId: string;
    productName: string;
    thumbnailImage: string;
    price: number;
    quantity: number;
}

interface IOrder {
    _id: string;
    orderId: string;
    buyerId: string;
    items: IOrderItem[];
    subtotal: number;
    commission: number;
    totalAmount: number;
    paymentMethod: string;
    paymentStatus:
    | "pending"
    | "paid"
    | "failed"
    | "cancelled"
    | "refunded";
    createdAt: string;
}

interface IOrdersResponse {
    success: boolean;
    message: string;
    data: IOrder[];
}

const formatPrice = (amount: number) =>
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

const statusStyles: Record<string, string> = {
    paid: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10",
    pending:
        "bg-yellow-500/10 text-yellow-400 border-yellow-500/30 shadow-yellow-500/10",
    failed: "bg-red-500/10 text-red-400 border-red-500/30 shadow-red-500/10",
    cancelled:
        "bg-gray-500/10 text-gray-400 border-gray-500/30 shadow-gray-500/10",
    refunded:
        "bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-purple-500/10",
};

export default function BuyerOrdersPage() {
    const [orders, setOrders] = useState<IOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [downloadingProductId, setDownloadingProductId] = useState<string | null>(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/orders/my-orders`,
                    {
                        method: "GET",
                        credentials: "include",
                    }
                );

                const result: IOrdersResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load your orders."
                    );
                }

                setOrders(result.data || []);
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

        fetchOrders();
    }, []);


    const handleDownload = async (productId: string) => {
        try {
            setDownloadingProductId(productId);

            const response = await fetch(
                `${API_URL}/products/${productId}/download`,
                {
                    method: "GET",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success || !result.data?.downloadUrl) {
                throw new Error(
                    result.message || "Failed to download product."
                );
            }

            // Start downloading the private digital file
            const link = document.createElement("a");
            link.href = result.data.downloadUrl;
            link.download = "";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast.add({
                title: "Download started",
                description: "Your digital product download has started.",
            });
        } catch (error) {
            toast.add({
                title: "Download failed",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong. Please try again.",
            });
        } finally {
            setDownloadingProductId(null);
        }
    };


    const totalOrders = orders.length;

    const paidOrders = orders.filter(
        (order) => order.paymentStatus === "paid"
    ).length;

    const totalSpent = orders
        .filter((order) => order.paymentStatus === "paid")
        .reduce((total, order) => total + order.totalAmount, 0);

    return (
        <div className="min-h-screen space-y-10">
            {/* Header */}
            <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#35D5D0]" />
                    Buyer Dashboard
                </p>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#F4FBFC] md:text-4xl">
                    My{" "}
                    <span className="bg-gradient-to-r from-[#35D5D0] via-[#6DE8E3] to-[#0F969C] bg-clip-text text-transparent">
                        Orders
                    </span>
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#9BB7BC]">
                    View your purchases and track your payment history.
                </p>
            </div>

            {/* Summary */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-[#35D5D0]/40 hover:shadow-xl hover:shadow-[#35D5D0]/10">
                    <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#35D5D0]/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

                    <div className="relative flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-[#9BB7BC]">
                                Total Orders
                            </p>

                            <p className="mt-3 text-4xl font-extrabold text-[#F4FBFC]">
                                {loading ? "—" : totalOrders}
                            </p>
                        </div>

                        <span className="rounded-xl bg-[#35D5D0]/10 p-3 ring-1 ring-[#35D5D0]/20">
                            <ShoppingBag
                                size={22}
                                className="text-[#35D5D0]"
                            />
                        </span>
                    </div>
                </div>

                <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:shadow-xl hover:shadow-emerald-500/10">
                    <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-400/10 blur-2xl" />

                    <div className="relative flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-[#9BB7BC]">
                                Successful Orders
                            </p>

                            <p className="mt-3 text-4xl font-extrabold text-emerald-400">
                                {loading ? "—" : paidOrders}
                            </p>
                        </div>

                        <span className="rounded-xl bg-emerald-400/10 p-3 ring-1 ring-emerald-400/20">
                            <CheckCircle2
                                size={22}
                                className="text-emerald-400"
                            />
                        </span>
                    </div>
                </div>

                <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-[#35D5D0]/40 hover:shadow-xl hover:shadow-[#35D5D0]/10 sm:col-span-2 lg:col-span-1">
                    <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#0F969C]/20 blur-2xl" />

                    <div className="relative flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-[#9BB7BC]">
                                Total Spent
                            </p>

                            <p className="mt-3 bg-gradient-to-r from-[#35D5D0] to-[#6DE8E3] bg-clip-text text-4xl font-extrabold text-transparent">
                                {loading ? "—" : formatPrice(totalSpent)}
                            </p>
                        </div>

                        <span className="rounded-xl bg-[#35D5D0]/10 p-3 ring-1 ring-[#35D5D0]/20">
                            <Wallet size={22} className="text-[#35D5D0]" />
                        </span>
                    </div>
                </div>
            </div>

            {/* Orders */}
            <div>
                <h2 className="mb-6 flex items-center gap-3 text-xl font-bold text-[#F4FBFC]">
                    <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                    Order History
                </h2>

                {loading ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center backdrop-blur">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#294D61] border-t-[#35D5D0]" />
                        <p className="mt-5 text-sm text-[#9BB7BC]">
                            Loading your orders...
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-500/5 p-8 text-center shadow-lg shadow-red-950/20">
                        <p className="text-red-400">{error}</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#35D5D0]/30 bg-gradient-to-b from-[#072E33]/60 to-[#072E33]/20 px-6 py-20 text-center backdrop-blur">
                        <div className="mb-5 rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
                            <Package size={38} className="text-[#35D5D0]" />
                        </div>

                        <h3 className="text-xl font-bold text-[#F4FBFC]">
                            No orders yet
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-[#9BB7BC]">
                            Your purchased products will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div
                                key={order._id}
                                className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] shadow-lg shadow-black/20 transition-all duration-300 hover:border-[#35D5D0]/30 hover:shadow-xl hover:shadow-[#35D5D0]/5"
                            >
                                {/* Order Header */}
                                <div className="flex flex-col gap-4 border-b border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
                                    <div className="space-y-1.5">
                                        <p className="text-xs font-medium uppercase tracking-wider text-[#9BB7BC]">
                                            Order ID
                                        </p>

                                        <p className="break-all text-sm font-bold text-[#F4FBFC]">
                                            {order.orderId}
                                        </p>

                                        <p className="flex items-center gap-1.5 text-xs text-[#9BB7BC]">
                                            <CalendarDays
                                                size={13}
                                                className="text-[#35D5D0]"
                                            />
                                            Purchased on{" "}
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`rounded-full border px-4 py-1.5 text-xs font-bold capitalize shadow-lg ${statusStyles[
                                                order.paymentStatus
                                            ] || statusStyles.pending
                                                }`}
                                        >
                                            {order.paymentStatus}
                                        </span>
                                    </div>
                                </div>

                                {/* Products */}
                                <div className="divide-y divide-white/5">
                                    {order.items.map((item, index) => (
                                        <div
                                            key={`${item.productId}-${index}`}
                                            className="flex flex-col gap-4 p-5 transition-colors duration-300 hover:bg-white/[0.02] sm:flex-row sm:items-center md:p-6"
                                        >
                                            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#05161A] shadow-md shadow-black/30 ring-1 ring-[#35D5D0]/10">
                                                <Image
                                                    src={item.thumbnailImage}
                                                    alt={item.productName}
                                                    fill
                                                    unoptimized
                                                    className="object-cover transition duration-500 hover:scale-110"
                                                    sizes="96px"
                                                />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-base font-bold tracking-tight text-[#F4FBFC]">
                                                    {item.productName}
                                                </h3>

                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    <span className="rounded-full bg-[#35D5D0]/10 px-3 py-1 text-xs text-[#A8C3C8] ring-1 ring-[#35D5D0]/15">
                                                        Quantity:{" "}
                                                        <span className="font-semibold text-[#F4FBFC]">
                                                            {item.quantity}
                                                        </span>
                                                    </span>

                                                    <span className="rounded-full bg-[#35D5D0]/10 px-3 py-1 text-xs text-[#A8C3C8] ring-1 ring-[#35D5D0]/15">
                                                        Unit price:{" "}
                                                        <span className="font-semibold text-[#F4FBFC]">
                                                            {formatPrice(
                                                                item.price
                                                            )}
                                                        </span>
                                                    </span>
                                                </div>
                                            </div>


                                            <div className="flex flex-col gap-3 sm:items-end">
                                                <div className="sm:text-right">
                                                    <p className="text-xs text-[#9BB7BC]">
                                                        Item total
                                                    </p>

                                                    <p className="mt-1 font-semibold text-[#35D5D0]">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>

                                                {order.paymentStatus === "paid" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDownload(item.productId)}
                                                        disabled={downloadingProductId === item.productId}
                                                        className="rounded-lg bg-[#0F969C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A] disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {downloadingProductId === item.productId
                                                            ? "Preparing..."
                                                            : "Download"}
                                                    </button>
                                                )}
                                            </div>

                                        </div>
                                    ))}
                                </div>

                                {/* Order Footer */}
                                <div className="flex flex-col gap-4 border-t border-white/10 bg-gradient-to-r from-[#051F24] to-[#06282D] p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
                                    <div className="flex items-center gap-3">
                                        <span className="rounded-lg bg-[#35D5D0]/10 p-2 ring-1 ring-[#35D5D0]/20">
                                            <CreditCard
                                                size={16}
                                                className="text-[#35D5D0]"
                                            />
                                        </span>

                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wider text-[#9BB7BC]">
                                                Payment Method
                                            </p>

                                            <p className="mt-0.5 text-sm font-semibold capitalize text-[#F4FBFC]">
                                                {order.paymentMethod}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="sm:text-right">
                                        <p className="text-xs font-medium uppercase tracking-wider text-[#9BB7BC]">
                                            Order Total
                                        </p>

                                        <p className="mt-0.5 bg-gradient-to-r from-[#35D5D0] to-[#6DE8E3] bg-clip-text text-2xl font-extrabold text-transparent">
                                            {formatPrice(order.totalAmount)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}