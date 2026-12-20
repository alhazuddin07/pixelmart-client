
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "@/components/ui/toast";
import {
    Heart,
    ShoppingBag,
    Trash2,
    ExternalLink,
    RefreshCw,
} from "lucide-react";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface IWishlistProduct {
    _id: string;
    name: string;
    categoryId: string;
    shortDescription: string;
    thumbnailImage: string;
    regularPrice: number;
    discountPrice?: number | null;
    fileType: string;
}

interface IWishlistItem {
    _id: string;
    buyerId: string;
    productId: string;
    createdAt: string;
    product: IWishlistProduct;
}

interface IWishlistResponse {
    success: boolean;
    message: string;
    data: IWishlistItem[];
}

const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount);

export default function BuyerWishlistPage() {
    const [wishlist, setWishlist] = useState<IWishlistItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [removingId, setRemovingId] = useState<string | null>(null);

    const fetchWishlist = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/wishlist`, {
                method: "GET",
                credentials: "include",
            });

            const result: IWishlistResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to load your wishlist."
                );
            }

            setWishlist(result.data || []);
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
        let isActive = true;

        const loadWishlist = async () => {
            try {
                const response = await fetch(`${API_URL}/wishlist`, {
                    method: "GET",
                    credentials: "include",
                });

                const result: IWishlistResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load your wishlist."
                    );
                }

                if (isActive) {
                    setWishlist(result.data || []);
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

        loadWishlist();

        return () => {
            isActive = false;
        };
    }, []);

    const handleRemove = async (wishlistId: string) => {
        try {
            setRemovingId(wishlistId);

            const response = await fetch(
                `${API_URL}/wishlist/${wishlistId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to remove product."
                );
            }

            setWishlist((previous) =>
                previous.filter((item) => item._id !== wishlistId)
            );

            toast.add({
                title: "Removed from wishlist",
                description: "Product removed successfully.",
            });
        } catch (err) {
            toast.add({
                title: "Removal failed",
                description:
                    err instanceof Error
                        ? err.message
                        : "Something went wrong.",
            });
        } finally {
            setRemovingId(null);
        }
    };

    const totalItems = wishlist.length;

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
                        Wishlist
                    </span>
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#9BB7BC]">
                    Keep your favorite digital products saved in one place.
                </p>
            </div>

            {/* Summary */}
            <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-[#35D5D0]/40 hover:shadow-xl hover:shadow-[#35D5D0]/10">
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#35D5D0]/10 blur-2xl" />

                <div className="relative flex items-start justify-between">
                    <div>
                        <p className="text-sm font-medium text-[#9BB7BC]">
                            Saved Products
                        </p>

                        <p className="mt-3 text-4xl font-extrabold text-[#F4FBFC]">
                            {loading ? "—" : totalItems}
                        </p>
                    </div>

                    <span className="rounded-xl bg-[#35D5D0]/10 p-3 ring-1 ring-[#35D5D0]/20">
                        <Heart size={22} className="text-[#35D5D0]" />
                    </span>
                </div>
            </div>

            {/* Wishlist Products */}
            <section>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="flex items-center gap-3 text-xl font-bold text-[#F4FBFC]">
                        <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                        Saved Products
                    </h2>

                    {!loading && !error && wishlist.length > 0 && (
                        <button
                            type="button"
                            onClick={fetchWishlist}
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#294D61] bg-[#072E33] px-4 py-2 text-sm font-semibold text-[#B8D1D8] transition hover:border-[#35D5D0]/40 hover:text-[#35D5D0] disabled:opacity-50"
                        >
                            <RefreshCw size={15} />
                            Refresh
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#294D61] border-t-[#35D5D0]" />

                        <p className="mt-5 text-sm text-[#9BB7BC]">
                            Loading your wishlist...
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-8 text-center">
                        <p className="text-red-400">{error}</p>

                        <button
                            type="button"
                            onClick={fetchWishlist}
                            className="mt-5 rounded-lg bg-[#0F969C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
                        >
                            Try Again
                        </button>
                    </div>
                ) : wishlist.length === 0 ? (
                    <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#35D5D0]/30 bg-gradient-to-b from-[#072E33]/60 to-[#072E33]/20 px-6 py-20 text-center">
                        <div className="mb-5 rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
                            <Heart size={38} className="text-[#35D5D0]" />
                        </div>

                        <h3 className="text-xl font-bold text-[#F4FBFC]">
                            Your wishlist is empty
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-[#9BB7BC]">
                            You haven&apos;t saved any products yet. Explore our
                            marketplace and save products you love.
                        </p>

                        <Link
                            href="/products"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#0F969C] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#0F969C]/20 transition hover:bg-[#35D5D0] hover:text-[#05161A]"
                        >
                            <ShoppingBag size={17} />
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                        {wishlist.map((item) => {
                            const product = item.product;

                            const hasDiscount =
                                product.discountPrice !== null &&
                                product.discountPrice !== undefined &&
                                product.discountPrice < product.regularPrice;

                            return (
                                <div
                                    key={item._id}
                                    className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-[#35D5D0]/30 hover:shadow-xl hover:shadow-[#35D5D0]/5"
                                >
                                    {/* Product Image */}
                                    <Link
                                        href={`/products/${product._id}`}
                                        className="relative block aspect-[4/3] overflow-hidden bg-[#05161A]"
                                    >
                                        <Image
                                            src={product.thumbnailImage}
                                            alt={product.name}
                                            fill
                                            unoptimized
                                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </Link>

                                    {/* Product Details */}
                                    <div className="space-y-4 p-5">
                                        <div>
                                            <h3 className="line-clamp-1 text-lg font-bold text-[#F4FBFC] transition-colors group-hover:text-[#35D5D0]">
                                                {product.name}
                                            </h3>

                                            <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#9BB7BC]">
                                                {product.shortDescription}
                                            </p>
                                        </div>

                                        {/* Price */}
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-xl font-extrabold text-[#35D5D0]">
                                                {formatPrice(
                                                    hasDiscount
                                                        ? product.discountPrice!
                                                        : product.regularPrice
                                                )}
                                            </span>

                                            {hasDiscount && (
                                                <span className="text-sm text-[#6DA5C0] line-through">
                                                    {formatPrice(
                                                        product.regularPrice
                                                    )}
                                                </span>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                                            <Link
                                                href={`/products/${product._id}`}
                                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F969C] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
                                            >
                                                View Product
                                                <ExternalLink size={14} />
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemove(item._id)
                                                }
                                                disabled={
                                                    removingId === item._id
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-400 transition hover:border-red-500/50 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <Trash2 size={14} />

                                                {removingId === item._id
                                                    ? "Removing..."
                                                    : "Remove"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
