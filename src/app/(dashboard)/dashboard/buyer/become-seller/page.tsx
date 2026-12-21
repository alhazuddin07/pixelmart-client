
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Store, XCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface ISellerApplication {
    _id: string;
    experience: string;
    reason: string;
    portfolioUrl?: string;
    status: "pending" | "approved" | "rejected";
    rejectionReason?: string;
    createdAt: string;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BecomeSellerPage() {
    const router = useRouter();

    // Authentication
    const { data: session, isPending: sessionPending } =
        authClient.useSession();

    const user = session?.user;
    const isAuthenticated = Boolean(user);

    // Form states
    const [experience, setExperience] = useState("");
    const [reason, setReason] = useState("");
    const [portfolioUrl, setPortfolioUrl] = useState("");

    // Application state
    const [application, setApplication] =
        useState<ISellerApplication | null>(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Authentication check and fetch application
    useEffect(() => {
        if (sessionPending) return;

        // Redirect guest users to sign in
        if (!isAuthenticated) {
            router.replace(
                "/sign-in?callbackURL=/dashboard/buyer/become-seller"
            );
            return;
        }

        const fetchMyApplication = async () => {
            try {
                setError("");

                const response = await fetch(
                    `${API_URL}/seller-applications/me`,
                    {
                        credentials: "include",
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load application."
                    );
                }

                const data = result.data;

                setApplication(data?.application ?? data ?? null);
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

        fetchMyApplication();
    }, [sessionPending, isAuthenticated, router]);

    // Submit seller application
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!experience.trim() || !reason.trim()) {
            setError("Please fill in all required fields.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await fetch(
                `${API_URL}/seller-applications`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        experience: experience.trim(),
                        reason: reason.trim(),
                        portfolioUrl: portfolioUrl.trim(),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to submit application."
                );
            }

            setApplication(result.data);
            setSuccess(
                "Your seller application was submitted successfully!"
            );

            setExperience("");
            setReason("");
            setPortfolioUrl("");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Loading state
    if (sessionPending || loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="relative h-12 w-12">
                    <div className="absolute inset-0 rounded-full border-4 border-[#294D61]/60" />
                    <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#35D5D0] shadow-[0_0_20px_-2px_rgba(53,213,208,0.6)]" />
                </div>
            </div>
        );
    }

    // Guest users should not see the application form
    if (!isAuthenticated) {
        return null;
    }

    const isPending = application?.status === "pending";

    return (
        <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:space-y-8 lg:px-0">

            {/* Header */}
            <section className="group relative flex flex-col items-start gap-4 overflow-hidden rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#072E33]/70 via-[#0B2A3A]/50 to-transparent p-5 backdrop-blur-md transition-all duration-300 hover:border-[#35D5D0]/40 sm:flex-row sm:gap-5 sm:rounded-3xl sm:p-6 md:p-8">
                <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-[#35D5D0]/10 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#35D5D0]/30 bg-gradient-to-br from-[#0A3F45] to-[#072E33] shadow-[0_0_24px_-4px_rgba(53,213,208,0.45)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 sm:h-14 sm:w-14">
                    <Store className="h-6 w-6 text-[#35D5D0] drop-shadow-[0_0_6px_rgba(53,213,208,0.6)] sm:h-7 sm:w-7" />
                </div>

                <div className="relative min-w-0">
                    <h1 className="bg-gradient-to-r from-[#F4FBFC] via-[#CFF3F2] to-[#35D5D0] bg-clip-text font-(family-name:--font-archivo-black) text-2xl tracking-tight text-transparent sm:text-3xl md:text-4xl">
                        Become a Seller
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#8DBBD2] sm:mt-3 sm:leading-7 md:text-base">
                        Join PixelMart as a seller and share your digital
                        products with customers. Submit your application
                        for admin review.
                    </p>
                </div>
            </section>

            {/* Application Status */}
            {application && (
                <section className="relative overflow-hidden rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#072E33]/80 to-[#072E33]/40 p-5 shadow-lg shadow-black/20 backdrop-blur-md sm:rounded-3xl sm:p-6 md:p-7">
                    <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#6DA5C0] sm:text-sm">
                        Your Application Status
                    </h2>

                    {/* Pending */}
                    {application.status === "pending" && (
                        <div className="flex items-start gap-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-4 sm:gap-4 sm:p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400/10 shadow-[0_0_18px_-4px_rgba(250,204,21,0.5)] sm:h-11 sm:w-11">
                                <Clock className="h-5 w-5 text-yellow-400" />
                            </div>

                            <div className="min-w-0">
                                <p className="font-semibold text-yellow-400">
                                    Application Pending
                                </p>
                                <p className="mt-1 text-sm leading-6 text-[#8DBBD2]">
                                    Your application is waiting for admin review.
                                    We will update your account after the review.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Rejected */}
                    {application.status === "rejected" && (
                        <div className="flex items-start gap-3 rounded-2xl border border-red-400/20 bg-red-400/5 p-4 sm:gap-4 sm:p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 shadow-[0_0_18px_-4px_rgba(248,113,113,0.5)] sm:h-11 sm:w-11">
                                <XCircle className="h-5 w-5 text-red-400" />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="font-semibold text-red-400">
                                    Application Rejected
                                </p>

                                <p className="mt-1 text-sm leading-6 text-[#8DBBD2]">
                                    Your previous application was rejected.
                                    You can review the feedback and apply again.
                                </p>

                                {application.rejectionReason && (
                                    <div className="mt-4 rounded-xl border border-red-400/20 bg-[#05161A]/60 p-4">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-red-300">
                                            Admin Feedback
                                        </p>
                                        <p className="mt-2 break-words text-sm leading-6 text-[#F4FBFC]">
                                            {application.rejectionReason}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Approved */}
                    {application.status === "approved" && (
                        <div className="flex items-start gap-3 rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/5 p-4 sm:gap-4 sm:p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#35D5D0]/10 shadow-[0_0_18px_-4px_rgba(53,213,208,0.6)] sm:h-11 sm:w-11">
                                <CheckCircle2 className="h-5 w-5 text-[#35D5D0]" />
                            </div>

                            <div className="min-w-0">
                                <p className="font-semibold text-[#35D5D0]">
                                    Application Approved
                                </p>
                                <p className="mt-1 text-sm leading-6 text-[#8DBBD2]">
                                    Your seller application has been approved.
                                    You can now access your seller dashboard.
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* Application Form */}
            {!isPending && application?.status !== "approved" && (
                <section className="relative overflow-hidden rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#072E33]/80 via-[#0B2A3A]/50 to-[#072E33]/30 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:rounded-3xl sm:p-7 md:p-9">
                    <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#35D5D0]/5 blur-3xl" />

                    <div className="relative mb-6 border-b border-[#294D61]/50 pb-5 sm:mb-8 sm:pb-6">
                        <h2 className="text-lg font-semibold tracking-tight text-[#F4FBFC] sm:text-xl">
                            Seller Application Form
                        </h2>
                        <p className="mt-1.5 text-sm text-[#8DBBD2]">
                            Tell us about yourself and your experience.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="relative space-y-5 sm:space-y-6"
                    >
                        {/* Experience */}
                        <div>
                            <label
                                htmlFor="experience"
                                className="mb-2 block text-sm font-medium text-[#F4FBFC]"
                            >
                                Your Experience <span className="text-red-400">*</span>
                            </label>

                            <textarea
                                id="experience"
                                value={experience}
                                onChange={(e) => setExperience(e.target.value)}
                                placeholder="Describe your experience with digital products, design, or other relevant skills..."
                                rows={4}
                                required
                                className="w-full resize-y rounded-xl border border-[#294D61] bg-[#05161A]/80 px-4 py-3 text-sm leading-6 text-[#F4FBFC] outline-none transition-all duration-200 placeholder:text-[#6DA5C0]/50 hover:border-[#35D5D0]/40 focus:border-[#35D5D0] focus:bg-[#05161A] focus:ring-4 focus:ring-[#35D5D0]/10 sm:px-5 sm:py-3.5 sm:text-base"
                            />
                        </div>

                        {/* Reason */}
                        <div>
                            <label
                                htmlFor="reason"
                                className="mb-2 block text-sm font-medium text-[#F4FBFC]"
                            >
                                Why do you want to become a seller?
                                <span className="text-red-400"> *</span>
                            </label>

                            <textarea
                                id="reason"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Tell us why you want to sell your digital products on PixelMart..."
                                rows={4}
                                required
                                className="w-full resize-y rounded-xl border border-[#294D61] bg-[#05161A]/80 px-4 py-3 text-sm leading-6 text-[#F4FBFC] outline-none transition-all duration-200 placeholder:text-[#6DA5C0]/50 hover:border-[#35D5D0]/40 focus:border-[#35D5D0] focus:bg-[#05161A] focus:ring-4 focus:ring-[#35D5D0]/10 sm:px-5 sm:py-3.5 sm:text-base"
                            />
                        </div>

                        {/* Portfolio */}
                        <div>
                            <label
                                htmlFor="portfolioUrl"
                                className="mb-2 block text-sm font-medium text-[#F4FBFC]"
                            >
                                Portfolio URL{" "}
                                <span className="text-[#6DA5C0]">(Optional)</span>
                            </label>

                            <input
                                id="portfolioUrl"
                                type="url"
                                value={portfolioUrl}
                                onChange={(e) => setPortfolioUrl(e.target.value)}
                                placeholder="https://yourportfolio.com"
                                className="w-full rounded-xl border border-[#294D61] bg-[#05161A]/80 px-4 py-3 text-sm text-[#F4FBFC] outline-none transition-all duration-200 placeholder:text-[#6DA5C0]/50 hover:border-[#35D5D0]/40 focus:border-[#35D5D0] focus:bg-[#05161A] focus:ring-4 focus:ring-[#35D5D0]/10 sm:px-5 sm:py-3.5 sm:text-base"
                            />
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="break-words rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        {/* Success */}
                        {success && (
                            <div className="break-words rounded-xl border border-[#35D5D0]/20 bg-[#35D5D0]/5 px-4 py-3 text-sm text-[#35D5D0]">
                                {success}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-3.5 text-sm font-semibold text-[#05161A] shadow-[0_8px_24px_-8px_rgba(53,213,208,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-8px_rgba(53,213,208,0.75)] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:text-base"
                        >
                            {submitting
                                ? "Submitting Application..."
                                : "Submit Seller Application"}
                        </button>
                    </form>
                </section>
            )}
        </div>
    );
}
