"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    Package,
    RefreshCw,
    Sparkles,
} from "lucide-react";

interface IProduct {
    _id: string;
    name: string;
    shortDescription: string;
    thumbnailImage: string;
    regularPrice: number;
    discountPrice?: number;
    fileType: string;
    category?: {
        _id: string;
        name: string;
        slug: string;
    };
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function SkeletonCard() {
    return (
        <div className="overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/50">
            <div className="aspect-[4/3] animate-pulse bg-[#0C7075]/15" />
            <div className="space-y-3 p-5">
                <div className="h-5 w-20 animate-pulse rounded-full bg-[#294D61]/50" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-[#294D61]/50" />
                <div className="h-4 w-full animate-pulse rounded bg-[#294D61]/30" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
                <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-[#294D61]/40" />
            </div>
        </div>
    );
}

export default function FeaturedProducts() {
    const [products, setProducts] = useState<IProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchFeaturedProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/products/public`);

            if (!response.ok) {
                throw new Error("Failed to load featured products.");
            }

            const result = await response.json();

            setProducts((result.data?.products || []).slice(0, 4));
        } catch (err) {
            console.error(err);
            setError("Unable to load featured products.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchFeaturedProducts();
        }, 0);

        return () => clearTimeout(timer);
    }, [fetchFeaturedProducts]);

    return (
        <section className="relative isolate overflow-hidden bg-[#05161A] px-5 py-20 text-[#F4FBFC] md:px-10 lg:px-16 lg:py-28">
            {/* Background: same grid + glows as the hero */}
            <div
                aria-hidden="true"
                className="hero-grid pointer-events-none absolute inset-0 -z-10"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-[#0F969C]/20 blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-[#35D5D0]/15 blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#6DE8E3]/10 blur-[110px]"
            />

            <div className="relative mx-auto max-w-7xl">
                {/* Section Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6 }}
                    className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
                >
                    <div>
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md">
                            <Sparkles size={14} />
                            Handpicked For You
                        </div>

                        <h2 className="font-[family-name:var(--font-archivo-black)] text-3xl leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
                            Featured{" "}
                            <span className="bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
                                Products.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-[#A5C1C9] md:text-base">
                            Discover quality digital products and creative resources
                            selected from our marketplace.
                        </p>
                    </div>

                    <Link
                        href="/products"
                        className="group inline-flex w-fit items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-5 py-2.5 text-sm font-bold text-[#35D5D0] backdrop-blur-md transition-all duration-300 hover:border-[#35D5D0]/60 hover:bg-[#35D5D0]/20 hover:text-[#6DE8E3] hover:shadow-[0_0_24px_-6px_#35D5D0]"
                    >
                        Explore All Products
                        <ArrowRight
                            size={17}
                            className="transition-transform group-hover:translate-x-1"
                        />
                    </Link>
                </motion.div>

                {/* Loading State */}
                {loading && (
                    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 px-5 text-center backdrop-blur-md">
                        <p className="text-red-300">{error}</p>
                        <button
                            type="button"
                            onClick={fetchFeaturedProducts}
                            className="mt-5 inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-5 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
                        >
                            <RefreshCw size={15} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && products.length === 0 && (
                    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#294D61] bg-[#072E33]/40 px-5 text-center backdrop-blur-md">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
                            <Package size={30} className="text-[#35D5D0]" />
                        </div>

                        <h3 className="text-xl font-bold">No Featured Products Yet</h3>

                        <p className="mt-2 text-sm text-[#A5C1C9]">
                            New digital products will appear here soon.
                        </p>
                    </div>
                )}

                {/* Product Grid */}
                {!loading && !error && products.length > 0 && (
                    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
                        {products.map((product, index) => {
                            const hasDiscount =
                                product.discountPrice !== undefined &&
                                product.discountPrice < product.regularPrice;

                            const discountPercent = hasDiscount
                                ? Math.round(
                                    ((product.regularPrice - product.discountPrice!) /
                                        product.regularPrice) *
                                    100
                                )
                                : 0;

                            return (
                                <motion.article
                                    key={product._id}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    whileHover={{ y: -8 }}
                                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.35)]"
                                >
                                    {/* Top shine line on hover */}
                                    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                                    {/* Product Image */}
                                    <Link
                                        href={`/products/${product._id}`}
                                        className="relative block aspect-[4/3] overflow-hidden bg-[#0C7075]/20"
                                    >
                                        {product.thumbnailImage ? (
                                            <Image
                                                src={product.thumbnailImage}
                                                alt={product.name}
                                                fill
                                                unoptimized
                                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center">
                                                <Package size={40} className="text-[#35D5D0]/60" />
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-[#072E33] via-[#072E33]/10 to-transparent" />

                                        {product.fileType && (
                                            <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
                                                {product.fileType}
                                            </span>
                                        )}

                                        {hasDiscount && (
                                            <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-2.5 py-1 text-[10px] font-extrabold text-[#05161A] shadow-lg shadow-[#35D5D0]/30">
                                                -{discountPercent}%
                                            </span>
                                        )}

                                        {/* Hover arrow */}
                                        <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-[#35D5D0]/40 bg-[#05161A]/80 text-[#35D5D0] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                            <ArrowUpRight size={18} />
                                        </span>
                                    </Link>

                                    {/* Product Information */}
                                    <div className="flex flex-1 flex-col p-5">
                                        <p className="mb-3 w-fit rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0]">
                                            {product.category?.name || "Uncategorized"}
                                        </p>

                                        <Link href={`/products/${product._id}`}>
                                            <h3 className="line-clamp-1 text-lg font-bold transition-colors hover:text-[#35D5D0]">
                                                {product.name}
                                            </h3>
                                        </Link>

                                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#A5C1C9]">
                                            {product.shortDescription}
                                        </p>

                                        {/* Price */}
                                        <div className="mt-5 flex items-end justify-between border-t border-[#294D61]/60 pt-4">
                                            <div className="flex items-baseline gap-2.5">
                                                <span className="text-2xl font-extrabold text-[#35D5D0]">
                                                    ${product.discountPrice ?? product.regularPrice}
                                                </span>

                                                {hasDiscount && (
                                                    <span className="text-sm text-[#78979D] line-through">
                                                        ${product.regularPrice}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Details Link */}
                                        <Link
                                            href={`/products/${product._id}`}
                                            className="group/btn relative mt-5 flex items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#0F969C] bg-[#0F969C]/10 py-3 text-sm font-semibold text-[#35D5D0] transition-all duration-300 hover:border-transparent hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/25"
                                        >
                                            View Details
                                            <ArrowRight
                                                size={16}
                                                className="transition-transform group-hover/btn:translate-x-1"
                                            />
                                        </Link>
                                    </div>
                                </motion.article>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Bottom Border (same as hero) */}
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
        </section>
    );
}