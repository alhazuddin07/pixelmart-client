"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Search, Users, RefreshCw, X } from "lucide-react";

interface ICreator {
    _id: string;
    name: string;
    image?: string;
    approvedProductCount: number;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function CreatorsPage() {
    const [creators, setCreators] = useState<ICreator[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchCreators = async () => {
            try {
                const response = await fetch(`${API_URL}/user/creators`);

                if (!response.ok) {
                    throw new Error("Failed to load creators.");
                }

                const result = await response.json();

                if (isMounted) {
                    setCreators(result.data || []);
                    setError("");
                }
            } catch (err) {
                console.error("Creators fetch error:", err);

                if (isMounted) {
                    setError("Unable to load creators. Please try again.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        void fetchCreators();

        return () => {
            isMounted = false;
        };
    }, []);

    const filteredCreators = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return creators.filter((creator) =>
            creator.name.toLowerCase().includes(keyword)
        );
    }, [creators, search]);

    const handleRetry = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/user/creators`);

            if (!response.ok) {
                throw new Error("Failed to load creators.");
            }

            const result = await response.json();
            setCreators(result.data || []);
        } catch (err) {
            console.error("Creators fetch error:", err);
            setError("Unable to load creators. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] text-[#F4FBFC]">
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

            {/* Hero Section */}
            <section className="px-4 pb-10 pt-16 sm:px-6 lg:px-8 lg:pb-14 lg:pt-24">
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto max-w-7xl text-center"
                >
                    <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-2 pl-3 pr-4 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md">
                        <span className="relative flex h-2 w-2">
                            <span className="hero-ping absolute inline-flex h-full w-full rounded-full bg-[#35D5D0]" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#35D5D0]" />
                        </span>
                        PixelMart Community
                    </div>

                    <h1 className="font-[family-name:var(--font-archivo-black)] text-4xl leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                        Meet Our{" "}
                        <span className="hero-shimmer-text bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
                            Creators.
                        </span>
                    </h1>

                    <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#A5C1C9] sm:text-base sm:leading-8">
                        Discover talented creators and explore their collection of
                        high-quality digital products.
                    </p>

                    {/* Search */}
                    <div className="mx-auto mt-10 max-w-xl">
                        <div className="group/search flex items-center gap-3 rounded-2xl border border-[#294D61] bg-[#072E33]/70 px-4 py-1.5 shadow-[0_15px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-300 focus-within:border-[#35D5D0]/60 focus-within:shadow-[0_0_0_4px_rgba(53,213,208,0.12),0_15px_50px_rgba(0,0,0,0.3)]">
                            <Search
                                size={20}
                                className="shrink-0 text-[#6DA5C0] transition-colors group-focus-within/search:text-[#35D5D0]"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search creators by name..."
                                aria-label="Search creators by name"
                                className="h-12 w-full bg-transparent text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0]"
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    aria-label="Clear search"
                                    className="flex shrink-0 items-center gap-1 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0] transition hover:bg-[#35D5D0]/20"
                                >
                                    <X size={13} />
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Creators Section */}
            <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                        <h2 className="flex items-center gap-3 text-xl font-bold">
                            <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                            Explore Creators
                            {!loading && !error && (
                                <span className="rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-0.5 text-sm font-semibold text-[#35D5D0]">
                                    {filteredCreators.length}
                                </span>
                            )}
                        </h2>

                        
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {Array.from({ length: 8 }).map((_, item) => (
                                <div
                                    key={item}
                                    className="rounded-2xl border border-[#294D61]/60 bg-[#072E33]/50 p-7"
                                >
                                    <div className="mx-auto mb-5 h-28 w-28 animate-pulse rounded-full bg-[#0C7075]/25" />
                                    <div className="mx-auto mb-3 h-4 w-1/2 animate-pulse rounded bg-[#294D61]/50" />
                                    <div className="mx-auto mb-6 h-3 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
                                    <div className="mx-auto h-11 w-full animate-pulse rounded-xl bg-[#294D61]/40" />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Error State */}
                    {!loading && error && (
                        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 px-6 text-center backdrop-blur-md">
                            <p className="mb-5 text-sm text-red-300">{error}</p>

                            <button
                                onClick={handleRetry}
                                className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
                            >
                                <RefreshCw size={16} />
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !error && filteredCreators.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4 }}
                            className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-[#294D61] bg-[#072E33]/40 px-6 text-center backdrop-blur-md"
                        >
                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
                                <Users size={30} className="text-[#35D5D0]" />
                            </div>

                            <h3 className="text-2xl font-bold text-[#F4FBFC]">
                                {search ? "No Creators Found" : "No Creators Available"}
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-[#A5C1C9]">
                                {search
                                    ? "Try searching with a different name."
                                    : "Creators will appear here when they publish products."}
                            </p>
                        </motion.div>
                    )}

                    {/* Creator Cards */}
                    {!loading && !error && filteredCreators.length > 0 && (
                        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredCreators.map((creator, index) => (
                                <motion.div
                                    key={creator._id}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{
                                        duration: 0.45,
                                        delay: Math.min(index, 8) * 0.06,
                                    }}
                                    whileHover={{ y: -8 }}
                                    className="group relative overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 p-7 text-center shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.35)]"
                                >
                                    {/* Top shine line on hover */}
                                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                                    {/* Soft glow behind avatar */}
                                    <div className="pointer-events-none absolute left-1/2 top-4 h-32 w-32 -translate-x-1/2 rounded-full bg-[#35D5D0]/0 blur-[50px] transition-all duration-500 group-hover:bg-[#35D5D0]/20" />

                                    {/* Profile Image */}
                                    <div className="relative mx-auto mb-5 h-28 w-28">
                                        {/* Gradient ring */}
                                        <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-[#35D5D0] to-[#0F969C] opacity-60 blur-[3px] transition-opacity duration-300 group-hover:opacity-100" />

                                        <div className="relative h-full w-full overflow-hidden rounded-full border-[3px] border-[#072E33] bg-[#0C7075]/30">
                                            {creator.image ? (
                                                <Image
                                                    src={creator.image}
                                                    alt={creator.name}
                                                    fill
                                                    sizes="112px"
                                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F969C]/40 to-[#072E33] text-4xl font-bold text-[#35D5D0]">
                                                    {creator.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Creator Information */}
                                    <h3 className="relative line-clamp-1 text-lg font-bold text-[#F4FBFC] transition-colors duration-300 group-hover:text-[#35D5D0]">
                                        {creator.name}
                                    </h3>

                                    <p className="relative mx-auto mt-3 w-fit rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#A5C1C9]">
                                        <span className="font-bold text-[#35D5D0]">
                                            {creator.approvedProductCount}
                                        </span>{" "}
                                        {creator.approvedProductCount === 1
                                            ? "Published Product"
                                            : "Published Products"}
                                    </p>

                                    <Link
                                        href={`/creators/${creator._id}`}
                                        className="group/btn relative mt-6 flex items-center justify-center gap-2 rounded-xl border border-[#0F969C] bg-[#0F969C]/10 px-4 py-3 text-sm font-semibold text-[#35D5D0] transition-all duration-300 hover:border-transparent hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/25 active:scale-[0.98]"
                                    >
                                        View Profile
                                        <ArrowUpRight
                                            size={17}
                                            className="transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                                        />
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Bottom Border (same as hero) */}
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
        </main>
    );
}