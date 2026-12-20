"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    Flame,
    Package,
    RefreshCw,
} from "lucide-react";

interface IProduct {
    _id: string;
    name: string;
    shortDescription: string;
    thumbnailImage: string;
    regularPrice: number;
    discountPrice?: number;
    fileType: string;
    sales: number;
    category?: {
        _id: string;
        name: string;
        slug: string;
    };
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function TrendingProducts() {
    const [products, setProducts] = useState<IProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchTrendingProducts = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/products/trending`);

            if (!response.ok) {
                throw new Error("Failed to load trending products.");
            }

            const result = await response.json();

            setProducts(result.data || []);
            setError("");
        } catch (err) {
            console.error("Trending products error:", err);
            setError("Unable to load trending products.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let isMounted = true;

        const loadTrendingProducts = async () => {
            try {
                const response = await fetch(`${API_URL}/products/trending`);

                if (!response.ok) {
                    throw new Error("Failed to load trending products.");
                }

                const result = await response.json();

                if (isMounted) {
                    setProducts(result.data || []);
                    setError("");
                }
            } catch (err) {
                console.error("Trending products error:", err);

                if (isMounted) {
                    setError("Unable to load trending products.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        void loadTrendingProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <section className="relative isolate overflow-hidden bg-[#05161A] px-4 py-20 text-[#F4FBFC] sm:px-6 lg:px-8 lg:py-28">
            {/* Background: same grid + glows as the hero (mirrored sides) */}
            <div
                aria-hidden="true"
                className="hero-grid pointer-events-none absolute inset-0 -z-10"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 top-10 -z-10 h-96 w-96 rounded-full bg-[#0F969C]/20 blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-[#35D5D0]/15 blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#6DE8E3]/10 blur-[110px]"
            />

            {/* Top divider line (separates from the section above) */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />

            <div className="relative mx-auto max-w-7xl">
                {/* Section Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
                >
                    <div>
                        <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-2 pl-3 pr-4 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md">
                            <Flame size={15} />
                            Popular Right Now
                        </div>

                        <h2 className="font-[family-name:var(--font-archivo-black)] text-3xl leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
                            Trending{" "}
                            <span className="hero-shimmer-text bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
                                Products.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-[#A5C1C9] sm:text-base">
                            Discover the digital products buyers are loving the most.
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
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/50"
                            >
                                <div className="aspect-[4/3] animate-pulse bg-[#0C7075]/15" />
                                <div className="space-y-3 p-5">
                                    <div className="h-3 w-1/3 animate-pulse rounded bg-[#294D61]/50" />
                                    <div className="h-5 w-3/4 animate-pulse rounded bg-[#294D61]/50" />
                                    <div className="h-3 w-full animate-pulse rounded bg-[#294D61]/30" />
                                    <div className="h-3 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
                                    <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-[#294D61]/40" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 px-6 text-center backdrop-blur-md">
                        <p className="mb-5 text-sm text-red-300">{error}</p>

                        <button
                            onClick={() => {
                                setLoading(true);
                                fetchTrendingProducts();
                            }}
                            className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && products.length === 0 && (
                    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#294D61] bg-[#072E33]/40 px-6 text-center backdrop-blur-md">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
                            <Package size={30} className="text-[#35D5D0]" />
                        </div>

                        <h3 className="text-xl font-bold text-[#F4FBFC]">
                            No Trending Products Yet
                        </h3>

                        <p className="mt-2 text-sm text-[#A5C1C9]">
                            Popular products will appear here as buyers make purchases.
                        </p>
                    </div>
                )}

                {/* Product Cards */}
                {!loading && !error && products.length > 0 && (
                    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
                        {products.map((product, index) => {
                            const price =
                                product.discountPrice ?? product.regularPrice;

                            const hasDiscount =
                                product.discountPrice !== undefined &&
                                product.discountPrice < product.regularPrice;

                            return (
                                <motion.div
                                    key={product._id}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{
                                        duration: 0.45,
                                        delay: index * 0.1,
                                    }}
                                    whileHover={{ y: -8 }}
                                    className="group relative overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.35)]"
                                >
                                    {/* Top shine line on hover */}
                                    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                                    {/* Product Image */}
                                    <Link
                                        href={`/products/${product._id}`}
                                        className="relative block aspect-[4/3] overflow-hidden bg-[#0C7075]/20"
                                    >
                                        <Image
                                            src={product.thumbnailImage}
                                            alt={product.name}
                                            fill
                                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                        />

                                        <div className="absolute inset-0 bg-gradient-to-t from-[#072E33] via-[#072E33]/10 to-transparent" />

                                        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-[#35D5D0]/30 bg-[#05161A]/80 px-3 py-1.5 text-xs font-semibold text-[#35D5D0] shadow-[0_0_20px_-6px_#35D5D0] backdrop-blur-md">
                                            <Flame size={13} />
                                            Trending
                                        </div>

                                        {/* Rank */}
                                        <span className="absolute right-3 top-3 flex h-8 min-w-8 items-center justify-center rounded-full border border-white/10 bg-black/40 px-2 text-xs font-extrabold text-white backdrop-blur-md">
                                            #{index + 1}
                                        </span>
                                    </Link>

                                    {/* Product Information */}
                                    <div className="p-5">
                                        <div className="mb-3 flex items-center justify-between gap-3">
                                            <span className="truncate rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0]">
                                                {product.category?.name || product.fileType}
                                            </span>

                                            <span className="shrink-0 text-xs font-medium text-[#A5C1C9]">
                                                <span className="font-bold text-[#35D5D0]">
                                                    {product.sales}
                                                </span>{" "}
                                                sold
                                            </span>
                                        </div>

                                        <Link href={`/products/${product._id}`}>
                                            <h3 className="line-clamp-1 text-lg font-bold text-[#F4FBFC] transition-colors group-hover:text-[#35D5D0]">
                                                {product.name}
                                            </h3>
                                        </Link>

                                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#A5C1C9]">
                                            {product.shortDescription}
                                        </p>

                                        <div className="mt-5 flex items-center justify-between border-t border-[#294D61]/60 pt-4">
                                            <div className="flex flex-col">
                                                {hasDiscount && (
                                                    <span className="text-xs text-[#78979D] line-through">
                                                        ${product.regularPrice.toFixed(2)}
                                                    </span>
                                                )}

                                                <span className="text-2xl font-extrabold text-[#35D5D0]">
                                                    ${price.toFixed(2)}
                                                </span>
                                            </div>

                                            <Link
                                                href={`/products/${product._id}`}
                                                aria-label={`View ${product.name}`}
                                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#0F969C] bg-[#0F969C]/10 text-[#35D5D0] transition-all duration-300 hover:border-transparent hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/25 active:scale-95"
                                            >
                                                <ArrowUpRight size={19} />
                                            </Link>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}