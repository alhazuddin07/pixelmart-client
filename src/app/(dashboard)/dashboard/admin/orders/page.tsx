
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    ShoppingBag,
    Search,
    RefreshCw,
    Loader2,
    Eye,
    X,
    CalendarDays,
    UserRound,
    CreditCard,
    Package,
    DollarSign,
    AlertCircle,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

type OrderStatus =
    | "pending"
    | "paid"
    | "failed"
    | "cancelled"
    | "refunded";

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
    buyerName: string;
    buyerEmail: string;
    items: IOrderItem[];
    subtotal: number;
    commission: number;
    totalAmount: number;
    paymentMethod: string;
    paymentStatus: OrderStatus;
    transactionId?: string;
    createdAt: string;
    updatedAt: string;
}

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE_URL.endsWith("/api/v1")
    ? API_BASE_URL
    : `${API_BASE_URL}/api/v1`;

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<IOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

    const fetchOrders = useCallback(async () => {
        const response = await fetch(`${API_URL}/admin/orders`, {
            method: "GET",
            credentials: "include",
            cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to load orders.");
        }

        return Array.isArray(result.data) ? result.data as IOrder[] : [];
    }, []);

    useEffect(() => {
        let ignore = false;

        const loadOrders = async () => {
            try {
                const data = await fetchOrders();

                if (!ignore) {
                    setOrders(data);
                }
            } catch (error) {
                if (!ignore) {
                    toast.add({
                        title: "Error",
                        description:
                            error instanceof Error
                                ? error.message
                                : "Failed to load orders.",
                    });
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        void loadOrders();

        return () => {
            ignore = true;
        };
    }, [fetchOrders]);

    const handleRefresh = async () => {
        setRefreshing(true);

        try {
            const data = await fetchOrders();
            setOrders(data);

            toast.add({
                title: "Success",
                description: "Orders refreshed successfully.",
            });
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Failed to refresh orders.",
            });
        } finally {
            setRefreshing(false);
        }
    };

    const filteredOrders = orders.filter((order) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            order.orderId?.toLowerCase().includes(searchValue) ||
            order.buyerName?.toLowerCase().includes(searchValue) ||
            order.buyerEmail?.toLowerCase().includes(searchValue) ||
            order.transactionId?.toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === "all" ||
            order.paymentStatus === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const totalRevenue = orders
        .filter((order) => order.paymentStatus === "paid")
        .reduce((total, order) => total + order.totalAmount, 0);

    const totalCommission = orders
        .filter((order) => order.paymentStatus === "paid")
        .reduce((total, order) => total + order.commission, 0);

    const paidOrders = orders.filter(
        (order) => order.paymentStatus === "paid"
    ).length;

    const pendingOrders = orders.filter(
        (order) => order.paymentStatus === "pending"
    ).length;

    const statusStyle: Record<OrderStatus, string> = {
        pending: "border-yellow-400/20 bg-yellow-400/10 text-yellow-300",
        paid: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
        failed: "border-red-400/20 bg-red-400/10 text-red-300",
        cancelled: "border-gray-400/20 bg-gray-400/10 text-gray-300",
        refunded: "border-purple-400/20 bg-purple-400/10 text-purple-300",
    };

    return (
        <div className="mx-auto w-full max-w-[1400px] min-w-0 space-y-7">
            {/* Header */}
            <section className="relative overflow-hidden rounded-3xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A353B] via-[#072E33] to-[#051B24] p-6 shadow-xl shadow-black/20 sm:p-8">
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#0F969C]/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0]">
                            Admin Dashboard
                        </p>

                        <h1 className="text-2xl font-bold text-[#F4FBFC] sm:text-3xl">
                            Manage Orders
                        </h1>

                        <p className="mt-2 text-sm text-[#A9C3C8]">
                            Monitor customer orders and payment information.
                        </p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={refreshing || loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#35D5D0]/30 bg-[#0F969C]/10 px-5 py-3 text-sm font-semibold text-[#35D5D0] transition hover:bg-[#0F969C]/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Orders"
                    value={orders.length}
                    icon={<ShoppingBag size={21} />}
                />

                <StatCard
                    title="Paid Orders"
                    value={paidOrders}
                    icon={<Package size={21} />}
                />

                <StatCard
                    title="Pending Orders"
                    value={pendingOrders}
                    icon={<CalendarDays size={21} />}
                />

                <StatCard
                    title="Paid Revenue"
                    value={`৳${totalRevenue.toLocaleString()}`}
                    icon={<DollarSign size={21} />}
                />
            </section>

            {/* Commission */}
            <section className="rounded-2xl border border-[#294D61]/60 bg-[#072E33]/70 p-5">
                <p className="text-sm text-[#A9C3C8]">
                    Total Platform Commission (Paid Orders)
                </p>
                <h2 className="mt-2 text-2xl font-bold text-[#35D5D0]">
                    ৳{totalCommission.toLocaleString()}
                </h2>
            </section>

            {/* Orders Table */}
            <section className="min-w-0 overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#07252D]/80 shadow-xl shadow-black/20">
                <div className="flex flex-col gap-4 border-b border-[#294D61]/60 p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-[#F4FBFC]">
                            All Orders
                        </h2>
                        <p className="mt-1 text-sm text-[#A9C3C8]">
                            {filteredOrders.length} orders found
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
                            />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search orders..."
                                className="w-full rounded-xl border border-[#294D61] bg-[#051B24] py-2.5 pl-10 pr-4 text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0]/60 focus:border-[#0F969C] sm:w-64"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="rounded-xl border border-[#294D61] bg-[#051B24] px-4 py-2.5 text-sm text-[#F4FBFC] outline-none focus:border-[#0F969C]"
                        >
                            <option value="all">All Status</option>
                            <option value="paid">Paid</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="refunded">Refunded</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <Loader2 className="animate-spin text-[#35D5D0]" size={30} />
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#0F969C]/10 text-[#35D5D0]">
                            <ShoppingBag size={28} />
                        </div>

                        <h3 className="text-lg font-semibold text-[#F4FBFC]">
                            {orders.length === 0
                                ? "No orders yet"
                                : "No matching orders"}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-[#A9C3C8]">
                            {orders.length === 0
                                ? "Customer orders will appear here after successful checkout."
                                : "Try changing your search or status filter."}
                        </p>
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left">
                            <thead className="border-b border-[#294D61]/60 bg-[#051B24]/70">
                                <tr className="text-xs uppercase tracking-wider text-[#6DA5C0]">
                                    <th className="px-5 py-4">Order</th>
                                    <th className="px-5 py-4">Buyer</th>
                                    <th className="px-5 py-4">Items</th>
                                    <th className="px-5 py-4">Amount</th>
                                    <th className="px-5 py-4">Payment</th>
                                    <th className="px-5 py-4">Date</th>
                                    <th className="px-5 py-4 text-right">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#294D61]/40">
                                {filteredOrders.map((order) => (
                                    <tr key={order._id} className="transition hover:bg-[#0C7075]/10">
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-[#F4FBFC]">
                                                {order.orderId}
                                            </p>
                                            <p className="mt-1 text-xs text-[#6DA5C0]">
                                                ID: {order._id.slice(-8)}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-medium text-[#F4FBFC]">
                                                {order.buyerName}
                                            </p>
                                            <p className="mt-1 text-xs text-[#A9C3C8]">
                                                {order.buyerEmail}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#A9C3C8]">
                                            {order.items?.length || 0} products
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-[#35D5D0]">
                                            ৳{order.totalAmount.toLocaleString()}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyle[order.paymentStatus] || statusStyle.pending}`}>
                                                {order.paymentStatus}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#A9C3C8]">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedOrder(order)}
                                                className="inline-flex items-center gap-2 rounded-lg border border-[#35D5D0]/20 bg-[#0F969C]/10 px-3 py-2 text-xs font-semibold text-[#35D5D0] transition hover:bg-[#0F969C]/20"
                                            >
                                                <Eye size={15} />
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#294D61] bg-[#072E33] shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-[#294D61] p-5">
                            <div>
                                <h2 className="text-xl font-bold text-[#F4FBFC]">
                                    Order Details
                                </h2>
                                <p className="mt-1 text-xs text-[#6DA5C0]">
                                    {selectedOrder.orderId}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="rounded-xl p-2 text-[#A9C3C8] transition hover:bg-[#0C7075]/30 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-5 p-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <DetailItem
                                    icon={<UserRound size={17} />}
                                    label="Buyer"
                                    value={selectedOrder.buyerName}
                                />
                                <DetailItem
                                    icon={<CreditCard size={17} />}
                                    label="Payment Method"
                                    value={selectedOrder.paymentMethod}
                                />
                                <DetailItem
                                    icon={<CalendarDays size={17} />}
                                    label="Purchase Date"
                                    value={new Date(selectedOrder.createdAt).toLocaleString()}
                                />
                                <DetailItem
                                    icon={<Package size={17} />}
                                    label="Payment Status"
                                    value={selectedOrder.paymentStatus}
                                />
                            </div>

                            <div className="rounded-2xl border border-[#294D61] bg-[#051B24]/60 p-4">
                                <h3 className="mb-4 font-semibold text-[#F4FBFC]">
                                    Ordered Products
                                </h3>

                                <div className="space-y-3">
                                    {selectedOrder.items?.map((item, index) => (
                                        <div
                                            key={`${item.productId}-${index}`}
                                            className="flex items-center justify-between gap-3 border-b border-[#294D61]/50 pb-3 last:border-0 last:pb-0"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-[#F4FBFC]">
                                                    {item.productName}
                                                </p>
                                                <p className="mt-1 text-xs text-[#A9C3C8]">
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>

                                            <p className="shrink-0 font-semibold text-[#35D5D0]">
                                                ৳{(item.price * item.quantity).toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3 rounded-2xl border border-[#294D61] bg-[#051B24]/60 p-4">
                                <SummaryRow label="Subtotal" value={selectedOrder.subtotal} />
                                <SummaryRow label="Platform Commission" value={selectedOrder.commission} />
                                <div className="flex items-center justify-between border-t border-[#294D61] pt-3">
                                    <span className="font-bold text-[#F4FBFC]">
                                        Total Amount
                                    </span>
                                    <span className="text-xl font-bold text-[#35D5D0]">
                                        ৳{selectedOrder.totalAmount.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {selectedOrder.transactionId && (
                                <div className="break-all rounded-xl border border-[#294D61] bg-[#051B24]/60 p-4">
                                    <p className="text-xs text-[#6DA5C0]">
                                        Transaction ID
                                    </p>
                                    <p className="mt-2 text-sm text-[#F4FBFC]">
                                        {selectedOrder.transactionId}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-[#294D61]/60 bg-[#072E33]/70 p-5 shadow-lg shadow-black/10">
            <div className="flex items-center justify-between">
                <p className="text-sm text-[#A9C3C8]">{title}</p>
                <div className="rounded-xl border border-[#35D5D0]/20 bg-[#0F969C]/10 p-2.5 text-[#35D5D0]">
                    {icon}
                </div>
            </div>
            <h3 className="mt-4 text-2xl font-bold text-[#F4FBFC]">
                {value}
            </h3>
        </div>
    );
}

function DetailItem({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-3 rounded-xl border border-[#294D61]/60 bg-[#051B24]/50 p-3">
            <span className="mt-0.5 text-[#35D5D0]">{icon}</span>
            <div className="min-w-0">
                <p className="text-xs text-[#6DA5C0]">{label}</p>
                <p className="mt-1 break-words text-sm font-medium capitalize text-[#F4FBFC]">
                    {value}
                </p>
            </div>
        </div>
    );
}

function SummaryRow({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-[#A9C3C8]">{label}</span>
            <span className="font-medium text-[#F4FBFC]">
                ৳{value.toLocaleString()}
            </span>
        </div>
    );
}
