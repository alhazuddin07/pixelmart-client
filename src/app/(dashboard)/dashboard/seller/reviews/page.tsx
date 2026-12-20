
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Star,
    MessageSquare,
    Loader2,
    AlertCircle,
    RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface ISellerReview {
    _id: string;
    productId: string;
    sellerId: string;
    buyerId: string;
    buyerName: string;
    buyerEmail: string;
    productName?: string;
    rating: number;
    comment: string;
    status: "published" | "removed";
    createdAt: string;
}

interface IApiResponse {
    success: boolean;
    message: string;
    data: ISellerReview[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SellerReviewsPage() {
    const { data: session } = authClient.useSession();

    const [reviews, setReviews] = useState<ISellerReview[]>([]);
    const [ratingFilter, setRatingFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError("");

            const token = session?.session?.token;

            const query =
                ratingFilter === "all" ? "" : `?rating=${ratingFilter}`;

            const response = await fetch(
                `${API_URL}/seller/reviews${query}`,
                {
                    method: "GET",
                    credentials: "include",
                    headers: token
                        ? { Authorization: `Bearer ${token}` }
                        : {},
                }
            );

            const result: IApiResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to load reviews.");
            }

            setReviews(Array.isArray(result.data) ? result.data : []);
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
        if (!session) return;

        let isActive = true;

        const loadReviews = async () => {
            try {
                setError("");

                const token = session.session?.token;

                const query =
                    ratingFilter === "all" ? "" : `?rating=${ratingFilter}`;

                const response = await fetch(
                    `${API_URL}/seller/reviews${query}`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: token
                            ? { Authorization: `Bearer ${token}` }
                            : {},
                    }
                );

                const result: IApiResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Failed to load reviews.");
                }

                if (isActive) {
                    setReviews(Array.isArray(result.data) ? result.data : []);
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

        loadReviews();

        return () => {
            isActive = false;
        };
    }, [session, ratingFilter]);

    const averageRating = useMemo(() => {
        if (!reviews.length) return 0;

        return (
            reviews.reduce((total, review) => total + review.rating, 0) /
            reviews.length
        );
    }, [reviews]);

    const ratingCounts = useMemo(() => {
        return [5, 4, 3, 2, 1].map((rating) => ({
            rating,
            count: reviews.filter(
                (review) => review.rating === rating
            ).length,
        }));
    }, [reviews]);

    const renderStars = (rating: number) => (
        <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    size={16}
                    className={
                        star <= rating
                            ? "fill-[#35D5D0] text-[#35D5D0]"
                            : "text-[#294D61]"
                    }
                />
            ))}
        </div>
    );

    if (loading && !reviews.length) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="animate-spin text-[#35D5D0]" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#05161A] px-4 py-8 text-[#F4FBFC] sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-8">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="font-(family-name:--font-archivo-black) text-2xl sm:text-3xl">
                            Customer Reviews
                        </h1>
                        <p className="mt-2 text-sm text-[#6DA5C0]">
                            See what customers think about your products.
                        </p>
                    </div>

                    <button
                        onClick={fetchReviews}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-[#294D61] bg-[#072E33] px-4 py-3 text-sm font-semibold text-[#B8D1D8] transition hover:border-[#0F969C] hover:text-white disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                        <AlertCircle size={19} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Statistics */}
                <div className="grid gap-5 md:grid-cols-2">

                    <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-[#0F969C]/15 p-3 text-[#35D5D0]">
                                <Star size={22} />
                            </div>
                            <p className="text-sm text-[#6DA5C0]">
                                Average Rating
                            </p>
                        </div>

                        <div className="mt-5 flex items-center gap-3">
                            <span className="text-4xl font-bold">
                                {averageRating.toFixed(1)}
                            </span>
                            {renderStars(Math.round(averageRating))}
                        </div>
                        <p className="mt-2 text-xs text-[#6DA5C0]">
                            Based on currently loaded reviews
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-[#0F969C]/15 p-3 text-[#35D5D0]">
                                <MessageSquare size={22} />
                            </div>
                            <p className="text-sm text-[#6DA5C0]">
                                Total Reviews
                            </p>
                        </div>

                        <p className="mt-5 text-4xl font-bold">
                            {reviews.length}
                        </p>
                        <p className="mt-2 text-xs text-[#6DA5C0]">
                            Published customer reviews
                        </p>
                    </div>
                </div>

                {/* Rating Breakdown */}
                <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
                    <h2 className="mb-6 text-lg font-bold">
                        Rating Breakdown
                    </h2>

                    <div className="space-y-4">
                        {ratingCounts.map(({ rating, count }) => {
                            const percentage = reviews.length
                                ? (count / reviews.length) * 100
                                : 0;

                            return (
                                <div
                                    key={rating}
                                    className="flex items-center gap-4"
                                >
                                    <div className="flex w-16 items-center gap-1 text-sm">
                                        {rating}
                                        <Star
                                            size={14}
                                            className="fill-[#35D5D0] text-[#35D5D0]"
                                        />
                                    </div>

                                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#05161A]">
                                        <div
                                            className="h-full rounded-full bg-[#0F969C] transition-all"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>

                                    <span className="w-8 text-right text-xs text-[#6DA5C0]">
                                        {count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Reviews List */}
                <section>
                    <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <h2 className="text-xl font-bold">
                            All Reviews
                        </h2>

                        <select
                            value={ratingFilter}
                            onChange={(e) => setRatingFilter(e.target.value)}
                            className="rounded-xl border border-[#294D61] bg-[#072E33] px-4 py-3 text-sm text-[#F4FBFC] outline-none focus:border-[#0F969C]"
                        >
                            <option value="all">All Ratings</option>
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="2">2 Stars</option>
                            <option value="1">1 Star</option>
                        </select>
                    </div>

                    {loading && reviews.length > 0 && (
                        <p className="mb-4 text-sm text-[#6DA5C0]">
                            Updating reviews...
                        </p>
                    )}

                    {!reviews.length && !error ? (
                        <div className="rounded-2xl border border-dashed border-[#294D61] bg-[#072E33]/50 px-6 py-16 text-center">
                            <MessageSquare
                                size={35}
                                className="mx-auto mb-4 text-[#0F969C]"
                            />
                            <h3 className="text-lg font-semibold">
                                No reviews yet
                            </h3>
                            <p className="mt-2 text-sm text-[#6DA5C0]">
                                Customer reviews for your products will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {reviews.map((review) => (
                                <article
                                    key={review._id}
                                    className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5 sm:p-6"
                                >
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                        <div>
                                            <h3 className="font-semibold text-[#F4FBFC]">
                                                {review.buyerName || "Customer"}
                                            </h3>

                                            <p className="mt-1 text-xs text-[#6DA5C0]">
                                                {review.buyerEmail}
                                            </p>

                                            <div className="mt-3">
                                                {renderStars(review.rating)}
                                            </div>
                                        </div>

                                        <span className="text-xs text-[#6DA5C0]">
                                            {new Date(review.createdAt).toLocaleDateString(
                                                "en-US",
                                                {
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "numeric",
                                                }
                                            )}
                                        </span>
                                    </div>

                                    <p className="mt-4 text-sm leading-7 text-[#B8D1D8]">
                                        {review.comment}
                                    </p>

                                    <div className="mt-5 border-t border-[#294D61] pt-4">
                                        <p className="text-xs text-[#6DA5C0]">
                                            Product ID: {review.productId}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}