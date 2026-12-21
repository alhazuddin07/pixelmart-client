"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Quote, Star, MessageSquareQuote } from "lucide-react";

interface IReview {
    _id: string;
    buyerName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function CustomerReviews() {
    const [reviews, setReviews] = useState<IReview[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await fetch(`${API_URL}/reviews/featured`);
                const result = await response.json();

                if (response.ok && result.success) {
                    setReviews(result.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch customer reviews:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, []);

    if (!loading && reviews.length === 0) {
        return null;
    }

    return (
        <section className="relative isolate overflow-hidden bg-[#05161A] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
            {/* Background (same as Why Choose PixelMart section) */}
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
                {/* Section Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
                >
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#35D5D0] shadow-lg shadow-[#35D5D0]/10 backdrop-blur-md sm:text-xs">
                        <MessageSquareQuote size={15} />
                        Customer Feedback
                    </div>

                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#F4FBFC] sm:text-4xl lg:text-5xl xl:text-6xl">
                        What Our Customers{" "}
                        <span className="bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
                            Say
                        </span>
                    </h2>

                    <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#35D5D0] to-[#0F969C]" />

                    <p className="mt-5 text-sm leading-7 text-[#8FB3BC] sm:text-base sm:leading-8">
                        Real experiences from people who shop, create, and grow with
                        PixelMart.
                    </p>
                </motion.div>

                {/* Reviews */}
                {loading ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-72 animate-pulse rounded-3xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/60 to-[#072E33]/40"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                        {reviews.map((review, index) => (
                            <motion.article
                                key={review._id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                whileHover={{ y: -8 }}
                                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/80 to-[#072E33]/60 p-6 shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.30)] sm:rounded-3xl sm:p-8"
                            >
                                {/* Top shine line */}
                                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                                {/* Corner glow */}
                                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#35D5D0]/10 blur-3xl transition-all duration-500 group-hover:bg-[#35D5D0]/20" />

                                {/* Big quote watermark */}
                                <Quote
                                    size={96}
                                    strokeWidth={1.2}
                                    className="pointer-events-none absolute -right-2 -top-2 rotate-6 text-white/[0.04] transition-colors duration-500 group-hover:text-[#35D5D0]/10 sm:size-28"
                                />

                                {/* Quote icon */}
                                <div className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0] shadow-inner shadow-[#35D5D0]/10 transition-all duration-300 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-[#35D5D0] group-hover:to-[#0F969C] group-hover:text-[#05161A]">
                                    <Quote size={22} />
                                </div>

                                {/* Rating */}
                                <div className="relative mb-4 flex items-center gap-1">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                            key={i}
                                            size={17}
                                            className={
                                                i < review.rating
                                                    ? "fill-[#FBBF75] text-[#FBBF75] drop-shadow-[0_0_6px_rgba(251,191,117,0.5)]"
                                                    : "text-[#294D61]"
                                            }
                                        />
                                    ))}
                                    <span className="ml-2 rounded-full bg-[#FBBF75]/10 px-2.5 py-0.5 text-xs font-bold text-[#FBBF75]">
                                        {review.rating}.0
                                    </span>
                                </div>

                                {/* Comment */}
                                <p className="relative mb-7 flex-1 text-sm leading-7 text-[#C1D8DD] sm:text-[15px] sm:leading-8">
                                    &quot;{review.comment}&quot;
                                </p>

                                {/* Customer Info */}
                                <div className="relative flex items-center gap-3 border-t border-white/10 pt-5">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0F969C] to-[#35D5D0] text-lg font-extrabold text-[#05161A] ring-2 ring-[#35D5D0]/30 ring-offset-2 ring-offset-[#072E33]">
                                        {review.buyerName?.charAt(0)?.toUpperCase() || "C"}
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="truncate font-bold tracking-tight text-[#F4FBFC]">
                                            {review.buyerName || "PixelMart Customer"}
                                        </h3>
                                        <p className="text-xs text-[#6DA5C0]">
                                            {new Date(review.createdAt).toLocaleDateString(
                                                "en-US",
                                                {
                                                    month: "long",
                                                    day: "numeric",
                                                    year: "numeric",
                                                }
                                            )}
                                        </p>
                                    </div>

                                    <div className="ml-auto hidden shrink-0 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0] min-[400px]:block">
                                        Customer
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}