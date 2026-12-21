"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Package, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

interface ICategory {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    image?: string;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function PopularCategories() {
    const router = useRouter();
    const [categories, setCategories] = useState<ICategory[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch(`${API_URL}/categories/active`);
                const result = await response.json();

                if (response.ok && result.success) {
                    setCategories((result.data || []).slice(0, 6));
                }
            } catch (error) {
                console.error("Failed to fetch categories:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    if (!loading && categories.length === 0) {
        return null;
    }

    return (
        <section className="relative isolate overflow-hidden bg-[#05161A] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
            {/* Background (same as Customer Reviews section) */}
            <div
                aria-hidden="true"
                className="hero-grid pointer-events-none absolute inset-0 -z-10"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-32 top-16 -z-10 h-72 w-72 rounded-full bg-[#0F969C]/20 blur-[100px] sm:h-96 sm:w-96 sm:blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-28 bottom-0 -z-10 h-72 w-72 rounded-full bg-[#35D5D0]/15 blur-[100px] sm:h-96 sm:w-96 sm:blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 -z-10 h-56 w-[30rem] -translate-x-1/2 rounded-full bg-[#6DE8E3]/10 blur-[110px]"
            />

            {/* Bottom Border */}
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />

            <div className="relative mx-auto max-w-7xl">
                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mb-10 flex flex-col justify-between gap-6 sm:mb-14 sm:flex-row sm:items-end"
                >
                    <div>
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#35D5D0] shadow-lg shadow-[#35D5D0]/10 backdrop-blur-md sm:text-xs">
                            <Sparkles size={15} className="animate-pulse" />
                            Explore Collections
                        </div>

                        <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#F4FBFC] sm:text-4xl lg:text-5xl">
                            Popular{" "}
                            <span className="bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
                                Categories
                            </span>
                        </h2>

                        <div className="mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#35D5D0] to-[#0F969C]" />

                        <p className="mt-5 max-w-xl text-sm leading-7 text-[#8FB3BC] sm:text-base sm:leading-8">
                            Find exactly what you need from our growing digital marketplace.
                        </p>
                    </div>

                    <button
                        onClick={() => router.push("/categories")}
                        className="group inline-flex w-fit items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-5 py-2.5 text-sm font-semibold text-[#35D5D0] backdrop-blur transition-all duration-300 hover:border-[#35D5D0]/60 hover:bg-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/25 active:scale-[0.97]"
                    >
                        Explore All Categories
                        <ArrowRight
                            size={17}
                            className="transition-transform group-hover:translate-x-1"
                        />
                    </button>
                </motion.div>

                {loading ? (
                    <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div
                                key={item}
                                className="h-60 animate-pulse rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/60 to-[#072E33]/40 sm:h-64 sm:rounded-3xl"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
                        {categories.map((category, index) => (
                            <motion.button
                                key={category._id}
                                type="button"
                                onClick={() =>
                                    router.push(
                                        `/products?category=${encodeURIComponent(category._id)}`
                                    )
                                }
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.45, delay: index * 0.08 }}
                                whileHover={{ y: -8 }}
                                className="group relative flex min-h-60 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/80 to-[#072E33]/70 p-5 text-left shadow-lg shadow-black/20 transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.30)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35D5D0]/60 sm:min-h-64 sm:rounded-3xl sm:p-7"
                            >
                                {/* Top shine line */}
                                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                                {category.image ? (
                                    <div className="absolute inset-0">
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className="h-full w-full object-cover opacity-25 transition-transform duration-700 group-hover:scale-110 group-hover:opacity-40"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#05161A] via-[#05161A]/80 to-[#05161A]/30" />
                                    </div>
                                ) : (
                                    <div className="absolute -right-5 -top-5 text-[#35D5D0]/10 transition-transform duration-500 group-hover:scale-125 group-hover:text-[#35D5D0]/15">
                                        <Package size={130} />
                                    </div>
                                )}

                                {/* Corner glow */}
                                <div className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rounded-full bg-[#35D5D0]/10 blur-3xl transition-all duration-500 group-hover:bg-[#35D5D0]/20" />

                                {/* Top row */}
                                <div className="relative z-10 flex items-start justify-between">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0] shadow-inner shadow-[#35D5D0]/10 backdrop-blur-md transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#35D5D0] group-hover:to-[#0F969C] group-hover:text-[#05161A] group-hover:shadow-lg group-hover:shadow-[#35D5D0]/30">
                                        <Package size={23} />
                                    </div>

                                    <span className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[11px] font-bold tracking-wider text-white/80 backdrop-blur-md">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </div>

                                {/* Content */}
                                <div className="relative z-10 mt-10">
                                    <h3 className="line-clamp-1 text-lg font-bold tracking-tight text-[#F4FBFC] transition-colors duration-300 group-hover:text-[#35D5D0] sm:text-xl">
                                        {category.name}
                                    </h3>

                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#9BBBC3]">
                                        {category.description || "Explore products in this category."}
                                    </p>

                                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#35D5D0]">
                                            Browse Products
                                            <ArrowRight
                                                size={16}
                                                className="transition-transform group-hover:translate-x-1"
                                            />
                                        </span>

                                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#35D5D0]/30 bg-[#05161A]/70 text-[#35D5D0] backdrop-blur-md transition-all duration-300 group-hover:border-transparent group-hover:bg-[#35D5D0] group-hover:text-[#05161A]">
                                            <ArrowUpRight size={16} />
                                        </span>
                                    </div>
                                </div>
                            </motion.button>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}