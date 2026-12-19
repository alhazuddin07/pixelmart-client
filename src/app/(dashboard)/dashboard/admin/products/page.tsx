
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Package,
    Search,
    RefreshCw,
    Eye,
    Check,
    X,
    CheckCircle2,
    Clock,
    XCircle,
    Loader2,
    Tag,
    Image as ImageIcon,
    FileArchive,
    CalendarDays,
    Layers3,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

type ProductStatus = "pending" | "approved" | "rejected" | "archived";
type FilterStatus = "all" | ProductStatus;

interface IProduct {
    _id: string;
    sellerId: string;
    name: string;
    categoryId: string | { _id: string; name?: string };
    shortDescription: string;
    fullDescription: string;
    thumbnailImage: string;
    previewImages: string[];
    digitalFile: {
        storageKey: string;
        originalName: string;
        mimeType: string;
        size: number;
    };
    regularPrice: number;
    discountPrice?: number;
    tags: string[];
    fileType: string;
    fileSize: number;
    status: ProductStatus;
    rejectionReason?: string;
    createdAt: string;
    updatedAt: string;
}

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE_URL.endsWith("/api/v1")
    ? API_BASE_URL
    : `${API_BASE_URL}/api/v1`;

export default function AdminProductsPage() {
    const [products, setProducts] = useState<IProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [filter, setFilter] = useState<FilterStatus>("all");
    const [search, setSearch] = useState("");

    const [selectedProduct, setSelectedProduct] =
        useState<IProduct | null>(null);

    const [approvePopoverOpen, setApprovePopoverOpen] = useState(false);
    const [rejectingProduct, setRejectingProduct] =
        useState<IProduct | null>(null);

    const [rejectionReason, setRejectionReason] = useState("");

    // Fetch products
    const fetchProducts = useCallback(async (): Promise<IProduct[]> => {
        const response = await fetch(`${API_URL}/admin/products`, {
            credentials: "include",
            cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to load products.");
        }

        const data = result.data;

        return Array.isArray(data) ? data : data?.products ?? [];
    }, []);

    // Initial loading
    useEffect(() => {
        let ignore = false;

        const loadProducts = async () => {
            try {
                const data = await fetchProducts();

                if (!ignore) {
                    setProducts(data);
                }
            } catch (error) {
                if (!ignore) {
                    toast.add({
                        title: "Error",
                        description:
                            error instanceof Error
                                ? error.message
                                : "Something went wrong.",
                    });
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        void loadProducts();

        return () => {
            ignore = true;
        };
    }, [fetchProducts]);

    // Statistics
    const stats = useMemo(
        () => ({
            total: products.length,
            pending: products.filter((p) => p.status === "pending").length,
            approved: products.filter((p) => p.status === "approved").length,
            rejected: products.filter((p) => p.status === "rejected").length,
        }),
        [products]
    );

    // Search and filter
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesFilter =
                filter === "all" || product.status === filter;

            const searchValue = search.toLowerCase();

            const matchesSearch =
                product.name?.toLowerCase().includes(searchValue) ||
                product.tags?.some((tag) =>
                    tag.toLowerCase().includes(searchValue)
                );

            return matchesFilter && matchesSearch;
        });
    }, [products, filter, search]);

    // Refresh
    const handleRefresh = async () => {
        setLoading(true);

        try {
            const data = await fetchProducts();
            setProducts(data);
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setLoading(false);
        }
    };

    // Approve product
    const handleApprove = async (id: string) => {
        try {
            setActionLoading(true);

            const response = await fetch(
                `${API_URL}/admin/products/${id}/approve`,
                {
                    method: "PATCH",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to approve product."
                );
            }

            const data = await fetchProducts();
            setProducts(data);

            toast.add({
                title: "Success",
                description: "Product approved successfully!",
            });

            setSelectedProduct(null);
            setApprovePopoverOpen(false);
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    // Reject product
    const handleReject = async () => {
        if (!rejectingProduct) return;

        if (!rejectionReason.trim()) {
            toast.add({
                title: "Error",
                description: "Please provide a rejection reason.",
            });
            return;
        }

        try {
            setActionLoading(true);

            const response = await fetch(
                `${API_URL}/admin/products/${rejectingProduct._id}/reject`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        reason: rejectionReason.trim(),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to reject product."
                );
            }

            const data = await fetchProducts();
            setProducts(data);

            toast.add({
                title: "Success",
                description: "Product rejected successfully!",
            });

            setRejectingProduct(null);
            setSelectedProduct(null);
            setRejectionReason("");
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    // Helpers
    const getStatusStyle = (status: string) => {
        switch (status) {
            case "pending":
                return "border-yellow-400/25 bg-yellow-400/10 text-yellow-300";
            case "approved":
                return "border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0]";
            case "rejected":
                return "border-red-400/25 bg-red-400/10 text-red-300";
            case "archived":
                return "border-[#6DA5C0]/25 bg-[#6DA5C0]/10 text-[#8DBBD2]";
            default:
                return "border-[#294D61] bg-[#294D61]/20 text-[#6DA5C0]";
        }
    };

    const formatDate = (date?: string) => {
        if (!date) return "N/A";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "N/A";

        return parsed.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatPrice = (price: number) =>
        `$${Number(price || 0).toFixed(2)}`;

    const formatFileSize = (size: number) => {
        if (!size) return "N/A";
        if (size < 1024) return `${size} B`;
        if (size < 1024 * 1024) {
            return `${(size / 1024).toFixed(2)} KB`;
        }

        return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    };

    const getCategoryName = (category: IProduct["categoryId"]) => {
        if (typeof category === "object" && category !== null) {
            return category.name || "Category";
        }

        return "Category";
    };

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">

            {/* Header */}
            <section className="relative overflow-hidden rounded-3xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A353B] via-[#072E33] to-[#051B24] p-5 shadow-xl shadow-black/20 sm:p-7">
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#35D5D0]/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-[#0F969C]/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#35D5D0]/25 bg-[#0F969C]/15 shadow-lg shadow-[#35D5D0]/10">
                            <Package className="h-7 w-7 text-[#35D5D0]" />
                        </div>

                        <div className="min-w-0">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0]">
                                Administration
                            </p>

                            <h1 className="font-(family-name:--font-archivo-black) text-2xl tracking-tight text-[#F4FBFC] sm:text-3xl">
                                Manage Products
                            </h1>

                            <p className="mt-2 text-sm leading-6 text-[#8DBBD2]">
                                Review, approve and manage marketplace products.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#35D5D0]/25 bg-[#05161A]/50 px-5 py-3 text-sm font-semibold text-[#B8D1D8] transition-all hover:border-[#35D5D0]/60 hover:bg-[#0F969C]/10 hover:text-[#35D5D0] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {[
                    {
                        label: "Total Products",
                        value: stats.total,
                        icon: Package,
                        color: "text-[#35D5D0]",
                        bg: "bg-[#35D5D0]/10",
                    },
                    {
                        label: "Pending",
                        value: stats.pending,
                        icon: Clock,
                        color: "text-yellow-400",
                        bg: "bg-yellow-400/10",
                    },
                    {
                        label: "Approved",
                        value: stats.approved,
                        icon: CheckCircle2,
                        color: "text-[#35D5D0]",
                        bg: "bg-[#35D5D0]/10",
                    },
                    {
                        label: "Rejected",
                        value: stats.rejected,
                        icon: XCircle,
                        color: "text-red-400",
                        bg: "bg-red-400/10",
                    },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="group min-w-0 rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A3037] to-[#07242C] p-4 shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:border-[#35D5D0]/30 sm:p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="min-w-0 text-xs font-medium text-[#8DBBD2] sm:text-sm">
                                    {stat.label}
                                </p>

                                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}>
                                    <Icon className={`h-5 w-5 ${stat.color}`} />
                                </div>
                            </div>

                            <p className="mt-4 text-2xl font-bold text-[#F4FBFC] sm:text-3xl">
                                {loading ? "—" : stat.value}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Product Table */}
            <section className="min-w-0 overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#07252D]/80 shadow-xl shadow-black/20">

                {/* Toolbar */}
                <div className="space-y-4 border-b border-[#294D61]/50 p-4 sm:p-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <Layers3 size={19} className="text-[#35D5D0]" />
                            <h2 className="text-lg font-semibold text-[#F4FBFC] sm:text-xl">
                                All Products
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-[#8DBBD2]">
                            Review product submissions from sellers.
                        </p>
                    </div>

                    {/* Search */}
                    <div className="relative w-full min-w-0">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search products by name or tag..."
                            className="block box-border h-12 w-full min-w-0 rounded-xl border border-[#294D61] bg-[#05161A]/70 pl-11 pr-4 text-sm text-[#F4FBFC] outline-none transition-all placeholder:text-[#6DA5C0]/60 focus:border-[#35D5D0]/70 focus:ring-4 focus:ring-[#35D5D0]/10"
                        />
                    </div>

                    {/* Filters */}
                    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin] [scrollbar-color:#294D61_transparent] sm:flex-wrap sm:overflow-visible">
                        {(
                            ["all", "pending", "approved", "rejected", "archived"] as FilterStatus[]
                        ).map((status) => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setFilter(status)}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold capitalize transition-all ${
                                    filter === status
                                        ? "bg-gradient-to-r from-[#0F969C] to-[#35D5D0] text-[#05161A] shadow-lg shadow-[#35D5D0]/10"
                                        : "border border-[#294D61] bg-[#05161A]/40 text-[#8DBBD2] hover:border-[#35D5D0]/50 hover:text-[#35D5D0]"
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading / Empty / Table */}
                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <Loader2 className="h-10 w-10 animate-spin text-[#35D5D0]" />
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#294D61]/50 bg-[#05161A]/50">
                            <Package className="h-8 w-8 text-[#6DA5C0]" />
                        </div>

                        <h3 className="font-semibold text-[#F4FBFC]">
                            No products found
                        </h3>

                        <p className="mt-2 text-sm text-[#8DBBD2]">
                            No products match your current search or filter.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#294D61_transparent]">
                        <table className="w-full min-w-[850px] text-left">
                            <thead>
                                <tr className="border-b border-[#294D61]/50 bg-[#05161A]/40 text-xs uppercase tracking-wider text-[#6DA5C0]">
                                    <th className="px-5 py-4 font-semibold">Product</th>
                                    <th className="px-5 py-4 font-semibold">Category</th>
                                    <th className="px-5 py-4 font-semibold">Price</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 font-semibold">Created</th>
                                    <th className="px-5 py-4 text-right font-semibold">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr
                                        key={product._id}
                                        className="border-b border-[#294D61]/30 transition-colors last:border-0 hover:bg-[#35D5D0]/[0.035]"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#294D61] bg-[#05161A]">
                                                    {product.thumbnailImage ? (
                                                        <img
                                                            src={product.thumbnailImage}
                                                            alt={product.name}
                                                            className="h-full w-full object-cover"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center">
                                                            <ImageIcon className="h-5 w-5 text-[#6DA5C0]" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="max-w-[230px] min-w-0">
                                                    <p className="truncate font-medium text-[#F4FBFC]">
                                                        {product.name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#6DA5C0]">
                                                        {product.fileType || "Digital Product"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#B8D1D8]">
                                            {getCategoryName(product.categoryId)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="text-sm font-semibold text-[#F4FBFC]">
                                                {formatPrice(
                                                    product.discountPrice ?? product.regularPrice
                                                )}
                                            </div>

                                            {product.discountPrice !== undefined && (
                                                <p className="mt-1 text-xs text-[#6DA5C0] line-through">
                                                    {formatPrice(product.regularPrice)}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(product.status)}`}>
                                                {product.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#B8D1D8]">
                                            {formatDate(product.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setApprovePopoverOpen(false);
                                                        setSelectedProduct(product);
                                                    }}
                                                    className="flex items-center gap-2 rounded-lg border border-[#294D61] bg-[#05161A]/40 px-3 py-2 text-xs font-semibold text-[#35D5D0] transition-all hover:border-[#35D5D0]/60 hover:bg-[#0F969C]/10"
                                                >
                                                    <Eye size={15} />
                                                    Details
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="border-t border-[#294D61]/40 px-5 py-4 text-xs text-[#6DA5C0]">
                    Showing {filteredProducts.length} of {products.length} products
                </div>
            </section>

            {/* Product Details Modal */}
            {selectedProduct && (
                <div
                    className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
                    onClick={() => {
                        setApprovePopoverOpen(false);
                        setSelectedProduct(null);
                    }}
                >
                    <div
                        className="relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#35D5D0]/15 bg-[#082A32] shadow-[0_25px_100px_rgba(0,0,0,0.6)] sm:max-h-[90vh] sm:rounded-3xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="relative shrink-0 overflow-hidden border-b border-[#294D61]/50 bg-gradient-to-r from-[#0B3B42] to-[#082A32] px-5 py-5 sm:px-7">
                            <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-[#35D5D0]/10 blur-3xl" />

                            <div className="relative flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="mb-2 flex items-center gap-2">
                                        <span className="h-2 w-2 rounded-full bg-[#35D5D0] shadow-[0_0_10px_#35D5D0]" />
                                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#35D5D0]">
                                            Product Review
                                        </span>
                                    </div>

                                    <h2 className="text-xl font-bold tracking-tight text-[#F4FBFC] sm:text-2xl">
                                        Product Details
                                    </h2>

                                    <p className="mt-1 text-sm text-[#8DBBD2]">
                                        Review the submitted product information.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setApprovePopoverOpen(false);
                                        setSelectedProduct(null);
                                    }}
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#294D61]/60 bg-[#05161A]/40 text-[#8DBBD2] transition-all hover:border-[#35D5D0]/40 hover:bg-[#0F969C]/15 hover:text-[#35D5D0]"
                                >
                                    <X size={19} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Scrollable Content */}
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 [scrollbar-color:#294D61_transparent] [scrollbar-width:thin] sm:px-7 sm:py-6">

                            {/* Thumbnail */}
                            <div className="group relative mb-6 overflow-hidden rounded-2xl border border-[#294D61]/70 bg-[#041C23]">
                                {selectedProduct.thumbnailImage ? (
                                    <img
                                        src={selectedProduct.thumbnailImage}
                                        alt={selectedProduct.name}
                                        className="block max-h-64 w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <div className="flex h-40 items-center justify-center">
                                        <ImageIcon className="h-10 w-10 text-[#6DA5C0]" />
                                    </div>
                                )}

                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05161A]/20 to-transparent" />
                            </div>

                            {/* Product Name and Status */}
                            <div className="mb-5 flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <h3 className="min-w-0 break-words text-lg font-bold leading-snug text-[#F4FBFC] sm:text-xl">
                                    {selectedProduct.name}
                                </h3>

                                <span className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(selectedProduct.status)}`}>
                                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                    {selectedProduct.status}
                                </span>
                            </div>

                            {/* Product Information */}
                            <div className="mb-5 grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                                {[
                                    {
                                        label: "Category",
                                        value: getCategoryName(selectedProduct.categoryId),
                                    },
                                    {
                                        label: "File Type",
                                        value: selectedProduct.fileType || "N/A",
                                    },
                                    {
                                        label: "Regular Price",
                                        value: formatPrice(selectedProduct.regularPrice),
                                    },
                                    {
                                        label: "Discount Price",
                                        value:
                                            selectedProduct.discountPrice !== undefined
                                                ? formatPrice(selectedProduct.discountPrice)
                                                : "No discount",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="box-border min-w-0 rounded-2xl border border-[#294D61]/60 bg-[#041E25]/65 p-4 transition-colors hover:border-[#35D5D0]/25"
                                    >
                                        <p className="text-xs font-medium text-[#6DA5C0]">
                                            {item.label}
                                        </p>

                                        <p className={`mt-1.5 break-words text-sm font-semibold ${
                                            item.label === "Discount Price"
                                                ? "text-[#35D5D0]"
                                                : "text-[#F4FBFC]"
                                        }`}>
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Short Description */}
                            <div className="mb-4 box-border w-full min-w-0 rounded-2xl border border-[#294D61]/50 bg-[#041E25]/45 p-4 sm:p-5">
                                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6DA5C0]">
                                    Short Description
                                </p>

                                <p className="mt-2 break-words text-sm leading-7 text-[#E1F0F2]">
                                    {selectedProduct.shortDescription || "No short description provided."}
                                </p>
                            </div>

                            {/* Full Description */}
                            <div className="mb-6 box-border w-full min-w-0 rounded-2xl border border-[#294D61]/50 bg-[#041E25]/45 p-4 sm:p-5">
                                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6DA5C0]">
                                    Full Description
                                </p>

                                <p className="mt-2 break-words whitespace-pre-wrap text-sm leading-7 text-[#E1F0F2]">
                                    {selectedProduct.fullDescription || "No full description provided."}
                                </p>
                            </div>

                            {/* Preview Images */}
                            {selectedProduct.previewImages?.length > 0 && (
                                <div className="mb-6 min-w-0">
                                    <div className="mb-3 flex items-center gap-2">
                                        <ImageIcon size={15} className="text-[#35D5D0]" />
                                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6DA5C0]">
                                            Preview Images
                                        </p>
                                    </div>

                                    <div className="grid w-full min-w-0 grid-cols-2 gap-3 sm:grid-cols-3">
                                        {selectedProduct.previewImages.map((image, index) => (
                                            <div
                                                key={`${image}-${index}`}
                                                className="group relative min-w-0 overflow-hidden rounded-2xl border border-[#294D61]/70 bg-[#041C23]"
                                            >
                                                <img
                                                    src={image}
                                                    alt={`Preview ${index + 1}`}
                                                    className="block aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = "none";
                                                    }}
                                                />

                                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#05161A]/90 to-transparent px-3 pb-2 pt-6">
                                                    <span className="text-[10px] font-medium text-[#D6EDEF]">
                                                        Preview {index + 1}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tags */}
                            {selectedProduct.tags?.length > 0 && (
                                <div className="mb-6 min-w-0">
                                    <div className="mb-3 flex items-center gap-2">
                                        <Tag size={15} className="text-[#35D5D0]" />
                                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6DA5C0]">
                                            Tags
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {selectedProduct.tags.map((tag, index) => (
                                            <span
                                                key={`${tag}-${index}`}
                                                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#294D61]/70 bg-[#041E25]/70 px-3 py-2 text-xs text-[#B8D1D8]"
                                            >
                                                <Tag size={11} className="shrink-0 text-[#35D5D0]" />
                                                <span className="break-all">{tag}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Digital File */}
                            <div className="mb-5 box-border w-full min-w-0 rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A343B]/70 to-[#041E25]/70 p-4 sm:p-5">
                                <div className="flex items-center gap-2">
                                    <FileArchive size={17} className="shrink-0 text-[#35D5D0]" />

                                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6DA5C0]">
                                        Digital File Information
                                    </p>
                                </div>

                                <p className="mt-4 break-all text-sm font-semibold text-[#F4FBFC]">
                                    {selectedProduct.digitalFile?.originalName || "N/A"}
                                </p>

                                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#8DBBD2]">
                                    <span>
                                        {selectedProduct.digitalFile?.mimeType || "N/A"}
                                    </span>

                                    <span className="h-1 w-1 rounded-full bg-[#6DA5C0]" />

                                    <span>
                                        {formatFileSize(
                                            selectedProduct.digitalFile?.size ||
                                            selectedProduct.fileSize
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* Rejection Reason */}
                            {selectedProduct.rejectionReason && (
                                <div className="mb-5 box-border w-full min-w-0 rounded-2xl border border-red-400/25 bg-red-400/[0.06] p-4 sm:p-5">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-red-300">
                                        Rejection Reason
                                    </p>

                                    <p className="mt-2 break-words text-sm leading-7 text-[#F4FBFC]">
                                        {selectedProduct.rejectionReason}
                                    </p>
                                </div>
                            )}

                            {/* Created Date */}
                            <div className="flex items-center gap-2 border-t border-[#294D61]/50 pt-4 text-xs text-[#6DA5C0]">
                                <CalendarDays size={14} />
                                Created: {formatDate(selectedProduct.createdAt)}
                            </div>

                            {/* Actions */}
                            {selectedProduct.status === "pending" && (
                                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#294D61]/50 pt-5 sm:grid-cols-2">

                                    {/* Approve */}
                                    <div className="relative min-w-0">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setApprovePopoverOpen((open) => !open)
                                            }
                                            disabled={actionLoading}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-5 py-3.5 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/10 transition-all hover:-translate-y-0.5 hover:shadow-[#35D5D0]/20 disabled:opacity-50"
                                        >
                                            <Check size={17} />
                                            Approve Product
                                        </button>

                                        {approvePopoverOpen && (
                                            <div className="absolute bottom-full left-1/2 z-[130] mb-3 w-72 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl border border-[#35D5D0]/20 bg-[#082A32] p-4 shadow-2xl">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 size={17} className="text-[#35D5D0]" />
                                                    <p className="text-sm font-semibold text-[#F4FBFC]">
                                                        Confirm approval?
                                                    </p>
                                                </div>

                                                <p className="mt-2 text-xs leading-5 text-[#8DBBD2]">
                                                    Are you sure you want to approve this product?
                                                </p>

                                                <div className="mt-4 flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setApprovePopoverOpen(false)}
                                                        className="rounded-lg border border-[#294D61] px-3.5 py-2 text-xs font-semibold text-[#B8D1D8] transition hover:bg-[#05161A]"
                                                    >
                                                        Cancel
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={actionLoading}
                                                        onClick={() => handleApprove(selectedProduct._id)}
                                                        className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-3.5 py-2 text-xs font-bold text-[#05161A] disabled:opacity-50"
                                                    >
                                                        {actionLoading ? (
                                                            <Loader2 size={14} className="animate-spin" />
                                                        ) : (
                                                            <Check size={14} />
                                                        )}
                                                        Confirm
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Reject */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setApprovePopoverOpen(false);
                                            setRejectingProduct(selectedProduct);
                                            setRejectionReason("");
                                        }}
                                        disabled={actionLoading}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/25 bg-red-400/[0.06] px-5 py-3.5 text-sm font-semibold text-red-300 transition-all hover:border-red-400/50 hover:bg-red-400/10 disabled:opacity-50"
                                    >
                                        <XCircle size={17} />
                                        Reject Product
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {rejectingProduct && (
                <div
                    className="fixed inset-0 z-[110] flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
                    onClick={() => {
                        if (!actionLoading) {
                            setRejectingProduct(null);
                        }
                    }}
                >
                    <div
                        className="w-full max-w-lg overflow-hidden rounded-t-3xl border border-red-400/20 bg-[#082A32] shadow-2xl sm:rounded-3xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="border-b border-red-400/15 bg-red-400/[0.04] p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/10">
                                        <XCircle size={20} className="text-red-300" />
                                    </div>

                                    <h2 className="text-lg font-bold text-[#F4FBFC]">
                                        Reject Product
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setRejectingProduct(null)}
                                    disabled={actionLoading}
                                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#8DBBD2] transition hover:bg-[#0C7075]/20 hover:text-white disabled:opacity-50"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            <p className="mt-3 text-sm leading-6 text-[#8DBBD2]">
                                Provide a reason for rejecting{" "}
                                <span className="font-semibold text-[#F4FBFC]">
                                    {rejectingProduct.name}
                                </span>.
                            </p>
                        </div>

                        <div className="w-full min-w-0 p-5 sm:p-6">
                            <label
                                htmlFor="rejection-reason"
                                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#8DBBD2]"
                            >
                                Rejection Reason
                            </label>

                            <textarea
                                id="rejection-reason"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                rows={5}
                                placeholder="Write the rejection reason..."
                                className="block box-border w-full min-w-0 resize-y rounded-xl border border-[#294D61] bg-[#041E25]/80 px-4 py-3 text-sm leading-6 text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/50 focus:border-red-400/60 focus:ring-4 focus:ring-red-400/10"
                            />

                            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setRejectingProduct(null)}
                                    disabled={actionLoading}
                                    className="rounded-xl border border-[#294D61] px-5 py-3 text-sm font-semibold text-[#B8D1D8] transition hover:bg-[#05161A] hover:text-white disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    onClick={handleReject}
                                    disabled={actionLoading || !rejectionReason.trim()}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {actionLoading && (
                                        <Loader2 size={17} className="animate-spin" />
                                    )}
                                    Confirm Rejection
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
