
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    CheckCircle2,
    Clock,
    XCircle,
    Eye,
    ExternalLink,
    RefreshCw,
    Store,
    Search,
    X,
    Check,
    Loader2,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

interface ISellerApplication {
    _id: string;
    userId: string;
    fullName: string;
    email: string;
    experience: string;
    reason: string;
    portfolioUrl?: string;
    status: "pending" | "approved" | "rejected";
    rejectionReason?: string;
    reviewedBy?: string;
    reviewedAt?: string;
    createdAt: string;
}

type FilterStatus = "all" | "pending" | "approved" | "rejected";

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE_URL.endsWith("/api/v1")
    ? API_BASE_URL
    : `${API_BASE_URL}/api/v1`;

export default function SellerApplicationsPage() {
    const [applications, setApplications] = useState<
        ISellerApplication[]
    >([]);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [filter, setFilter] = useState<FilterStatus>("all");
    const [search, setSearch] = useState("");

    const [selectedApplication, setSelectedApplication] =
        useState<ISellerApplication | null>(null);

    const [rejectingApplication, setRejectingApplication] =
        useState<ISellerApplication | null>(null);

    const [rejectionReason, setRejectionReason] = useState("");
    const [approvePopoverOpen, setApprovePopoverOpen] = useState(false);

    // Fetch applications
    const fetchApplications = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/seller-applications`,
                {
                    credentials: "include",
                    cache: "no-store",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to load seller applications."
                );
            }

            const data = result.data;

            setApplications(
                Array.isArray(data)
                    ? data
                    : data?.applications ?? []
            );
        } catch (err) {
            toast.add({
                title: "Error",
                description:
                    err instanceof Error
                        ? err.message
                        : "Something went wrong.",
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let isMounted = true;

        const loadApplications = async () => {
            try {
                await fetchApplications();
            } finally {
                if (!isMounted) return;
            }
        };

        loadApplications();

        return () => {
            isMounted = false;
        };
    }, [fetchApplications]);

    // Lock background scroll when any modal is open
    useEffect(() => {
        const isModalOpen = selectedApplication || rejectingApplication;

        if (isModalOpen) {
            const scrollbarWidth =
                window.innerWidth - document.documentElement.clientWidth;

            document.body.style.overflow = "hidden";
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        } else {
            document.body.style.overflow = "";
            document.body.style.paddingRight = "";
        }

        return () => {
            document.body.style.overflow = "";
            document.body.style.paddingRight = "";
        };
    }, [selectedApplication, rejectingApplication]);

    // Application statistics
    const stats = useMemo(() => {
        return {
            total: applications.length,
            pending: applications.filter(
                (app) => app.status === "pending"
            ).length,
            approved: applications.filter(
                (app) => app.status === "approved"
            ).length,
            rejected: applications.filter(
                (app) => app.status === "rejected"
            ).length,
        };
    }, [applications]);

    // Search and filter
    const filteredApplications = useMemo(() => {
        return applications.filter((app) => {
            const matchesFilter =
                filter === "all" || app.status === filter;

            const searchText = search.toLowerCase();

            const matchesSearch =
                app.fullName?.toLowerCase().includes(searchText) ||
                app.email?.toLowerCase().includes(searchText);

            return matchesFilter && matchesSearch;
        });
    }, [applications, filter, search]);

    // Approve application
    const handleApprove = async (id: string) => {
        try {
            setActionLoading(true);

            const response = await fetch(
                `${API_URL}/seller-applications/${id}/approve`,
                {
                    method: "PATCH",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to approve application."
                );
            }

            toast.add({
                title: "Success",
                description: "Seller application approved successfully!",
            });

            setSelectedApplication(null);

            await fetchApplications();
        } catch (err) {
            toast.add({
                title: "Error",
                description:
                    err instanceof Error
                        ? err.message
                        : "Something went wrong.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    // Reject application
    const handleReject = async () => {
        if (!rejectingApplication) return;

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
                `${API_URL}/seller-applications/${rejectingApplication._id}/reject`,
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
                    result.message || "Failed to reject application."
                );
            }

            toast.add({
                title: "Success",
                description: "Seller application rejected successfully!",
            });

            setRejectingApplication(null);
            setSelectedApplication(null);
            setRejectionReason("");

            await fetchApplications();
        } catch (err) {
            toast.add({
                title: "Error",
                description:
                    err instanceof Error
                        ? err.message
                        : "Something went wrong.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "pending":
                return "border-yellow-400/30 bg-yellow-400/10 text-yellow-300 shadow-[0_0_14px_-4px_rgba(250,204,21,0.5)]";

            case "approved":
                return "border-[#35D5D0]/30 bg-[#35D5D0]/10 text-[#35D5D0] shadow-[0_0_14px_-4px_rgba(53,213,208,0.55)]";

            case "rejected":
                return "border-red-400/30 bg-red-400/10 text-red-300 shadow-[0_0_14px_-4px_rgba(248,113,113,0.5)]";

            default:
                return "border-[#294D61] bg-[#294D61]/20 text-[#6DA5C0]";
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getInitial = (name?: string) =>
        name?.trim()?.charAt(0)?.toUpperCase() || "?";

    return (
        <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:space-y-8 lg:px-8">
            {/* Header */}
            <section className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#072E33]/70 via-[#0B2A3A]/50 to-transparent p-5 shadow-xl shadow-black/20 backdrop-blur-md transition-all duration-300 hover:border-[#35D5D0]/40 sm:flex-row sm:items-center sm:rounded-3xl sm:p-6 md:p-8">
                <div className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full bg-[#35D5D0]/10 blur-3xl" />

                <div className="relative flex items-start gap-4 sm:gap-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#35D5D0]/30 bg-gradient-to-br from-[#0A3F45] to-[#072E33] shadow-[0_0_24px_-4px_rgba(53,213,208,0.45)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 sm:h-14 sm:w-14">
                        <Store className="h-6 w-6 text-[#35D5D0] drop-shadow-[0_0_6px_rgba(53,213,208,0.6)] sm:h-7 sm:w-7" />
                    </div>

                    <div className="min-w-0">
                        <h1 className="bg-gradient-to-r from-[#F4FBFC] via-[#CFF3F2] to-[#35D5D0] bg-clip-text font-(family-name:--font-archivo-black) text-2xl tracking-tight text-transparent sm:text-3xl md:text-4xl">
                            Seller Applications
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-[#8DBBD2] sm:leading-7 md:text-base">
                            Review and manage seller registration requests.
                        </p>
                    </div>
                </div>

                <button
                    onClick={fetchApplications}
                    disabled={loading}
                    className="relative flex w-full items-center justify-center gap-2 rounded-xl border border-[#294D61] bg-[#05161A]/60 px-5 py-3 text-sm font-medium text-[#F4FBFC] shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#35D5D0] hover:text-[#35D5D0] hover:shadow-[0_10px_24px_-8px_rgba(53,213,208,0.45)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {[
                    {
                        label: "Total Applications",
                        value: stats.total,
                        icon: Store,
                        color: "text-[#35D5D0]",
                        iconBg: "bg-[#35D5D0]/10 shadow-[0_0_18px_-4px_rgba(53,213,208,0.6)]",
                        hover: "hover:border-[#35D5D0]/50 hover:shadow-[0_16px_32px_-12px_rgba(53,213,208,0.35)]",
                    },
                    {
                        label: "Pending",
                        value: stats.pending,
                        icon: Clock,
                        color: "text-yellow-400",
                        iconBg: "bg-yellow-400/10 shadow-[0_0_18px_-4px_rgba(250,204,21,0.55)]",
                        hover: "hover:border-yellow-400/50 hover:shadow-[0_16px_32px_-12px_rgba(250,204,21,0.3)]",
                    },
                    {
                        label: "Approved",
                        value: stats.approved,
                        icon: CheckCircle2,
                        color: "text-[#35D5D0]",
                        iconBg: "bg-[#35D5D0]/10 shadow-[0_0_18px_-4px_rgba(53,213,208,0.6)]",
                        hover: "hover:border-[#35D5D0]/50 hover:shadow-[0_16px_32px_-12px_rgba(53,213,208,0.35)]",
                    },
                    {
                        label: "Rejected",
                        value: stats.rejected,
                        icon: XCircle,
                        color: "text-red-400",
                        iconBg: "bg-red-400/10 shadow-[0_0_18px_-4px_rgba(248,113,113,0.55)]",
                        hover: "hover:border-red-400/50 hover:shadow-[0_16px_32px_-12px_rgba(248,113,113,0.3)]",
                    },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className={`group relative overflow-hidden rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#072E33]/80 to-[#072E33]/40 p-4 shadow-lg shadow-black/20 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 sm:p-5 ${stat.hover}`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-medium text-[#8DBBD2] sm:text-sm">
                                    {stat.label}
                                </p>

                                <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 sm:h-10 sm:w-10 ${stat.iconBg}`}
                                >
                                    <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color}`} />
                                </div>
                            </div>

                            <p className="mt-3 text-2xl font-bold tracking-tight text-[#F4FBFC] sm:mt-4 sm:text-3xl">
                                {loading ? "—" : stat.value}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Applications */}
            <section className="overflow-hidden rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#072E33]/80 via-[#0B2A3A]/50 to-[#072E33]/30 shadow-xl shadow-black/20 backdrop-blur-md sm:rounded-3xl">
                <div className="space-y-4 border-b border-[#294D61]/60 p-4 sm:p-5 md:p-6">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight text-[#F4FBFC] sm:text-xl">
                            All Applications
                        </h2>

                        <p className="mt-1 text-sm text-[#8DBBD2]">
                            Review applicant information and take action.
                        </p>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name or email..."
                            className="w-full rounded-xl border border-[#294D61] bg-[#05161A]/80 py-3 pl-11 pr-4 text-sm text-[#F4FBFC] outline-none transition-all duration-200 placeholder:text-[#6DA5C0]/50 hover:border-[#35D5D0]/40 focus:border-[#35D5D0] focus:bg-[#05161A] focus:ring-4 focus:ring-[#35D5D0]/10 sm:py-3.5 sm:text-base"
                        />
                    </div>

                    {/* Filters */}
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                        {(
                            ["all", "pending", "approved", "rejected"] as FilterStatus[]
                        ).map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold capitalize transition-all duration-200 active:scale-95 ${filter === status
                                        ? "bg-gradient-to-r from-[#0F969C] to-[#35D5D0] text-[#05161A] shadow-[0_6px_18px_-6px_rgba(53,213,208,0.7)]"
                                        : "border border-[#294D61] bg-[#05161A]/40 text-[#8DBBD2] hover:-translate-y-0.5 hover:border-[#35D5D0] hover:text-[#35D5D0]"
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Application list */}
                {loading ? (
                    <div className="flex min-h-60 items-center justify-center">
                        <div className="relative h-12 w-12">
                            <div className="absolute inset-0 rounded-full border-4 border-[#294D61]/60" />
                            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#35D5D0] shadow-[0_0_20px_-2px_rgba(53,213,208,0.6)]" />
                        </div>
                    </div>
                ) : filteredApplications.length === 0 ? (
                    <div className="flex min-h-60 flex-col items-center justify-center px-5 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#294D61] bg-[#05161A]/60 shadow-[0_0_30px_-8px_rgba(53,213,208,0.3)]">
                            <Store className="h-8 w-8 text-[#294D61]" />
                        </div>

                        <h3 className="font-semibold text-[#F4FBFC]">
                            No applications found
                        </h3>

                        <p className="mt-2 max-w-xs text-sm text-[#8DBBD2]">
                            There are no applications matching your search.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#294D61_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#294D61]">
                        <table className="w-full min-w-[750px] text-left">
                            <thead>
                                <tr className="border-b border-[#294D61]/60 bg-[#05161A]/40 text-xs uppercase tracking-[0.12em] text-[#6DA5C0]">
                                    <th className="px-4 py-4 font-semibold sm:px-6">Applicant</th>
                                    <th className="px-4 py-4 font-semibold sm:px-6">Applied Date</th>
                                    <th className="px-4 py-4 font-semibold sm:px-6">Status</th>
                                    <th className="px-4 py-4 text-right font-semibold sm:px-6">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredApplications.map((app) => (
                                    <tr
                                        key={app._id}
                                        className="border-b border-[#294D61]/40 transition-colors duration-200 last:border-b-0 hover:bg-[#35D5D0]/[0.04]"
                                    >
                                        <td className="px-4 py-4 sm:px-6 sm:py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#35D5D0]/25 bg-gradient-to-br from-[#0F969C]/40 to-[#072E33] text-sm font-bold text-[#CFF3F2] shadow-[0_0_16px_-4px_rgba(53,213,208,0.4)]">
                                                    {getInitial(app.fullName)}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-[#F4FBFC]">
                                                        {app.fullName}
                                                    </p>

                                                    <p className="mt-0.5 truncate text-xs text-[#6DA5C0]">
                                                        {app.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-[#B8D1D8] sm:px-6 sm:py-5">
                                            {formatDate(app.createdAt)}
                                        </td>

                                        <td className="px-4 py-4 sm:px-6 sm:py-5">
                                            <span
                                                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                                                    app.status
                                                )}`}
                                            >
                                                {app.status}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 sm:px-6 sm:py-5">
                                            <div className="flex justify-end">
                                                <button
                                                    onClick={() => setSelectedApplication(app)}
                                                    className="flex items-center gap-2 rounded-lg border border-[#294D61] bg-[#05161A]/40 px-3 py-2 text-xs font-semibold text-[#35D5D0] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#35D5D0] hover:bg-[#0F969C]/15 hover:shadow-[0_8px_18px_-8px_rgba(53,213,208,0.5)] active:translate-y-0 active:scale-95"
                                                >
                                                    <Eye size={15} />
                                                    View Details
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Application Details Modal */}
            {selectedApplication && (
                <div
                    className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
                    onClick={() => {
                        setApprovePopoverOpen(false);
                        setSelectedApplication(null);
                    }}
                >
                    <div
                        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto overflow-x-hidden rounded-t-3xl border border-[#294D61]/70 bg-gradient-to-br from-[#072E33] via-[#0A2F38] to-[#072E33] p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] [scrollbar-width:thin] [scrollbar-color:#294D61_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#294D61] sm:rounded-3xl sm:p-7"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#35D5D0]/10 blur-3xl" />

                        <div className="relative flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <h2 className="text-lg font-bold tracking-tight text-[#F4FBFC] sm:text-xl">
                                    Application Details
                                </h2>

                                <p className="mt-1 text-sm text-[#8DBBD2]">
                                    Review applicant information.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setApprovePopoverOpen(false);
                                    setSelectedApplication(null);
                                }}
                                className="shrink-0 rounded-xl border border-transparent p-2 text-[#6DA5C0] transition-all duration-200 hover:rotate-90 hover:border-[#294D61] hover:bg-[#0C7075]/20 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="relative mt-5 space-y-5 sm:mt-6">
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#294D61]/70 bg-[#05161A]/70 p-4 shadow-inner shadow-black/30">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#35D5D0]/25 bg-gradient-to-br from-[#0F969C]/40 to-[#072E33] text-base font-bold text-[#CFF3F2] shadow-[0_0_18px_-4px_rgba(53,213,208,0.45)]">
                                        {getInitial(selectedApplication.fullName)}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="font-semibold text-[#F4FBFC]">
                                            {selectedApplication.fullName}
                                        </p>

                                        <p className="mt-0.5 break-all text-sm text-[#8DBBD2]">
                                            {selectedApplication.email}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                                        selectedApplication.status
                                    )}`}
                                >
                                    {selectedApplication.status}
                                </span>
                            </div>

                            <div className="rounded-2xl border border-[#294D61]/40 bg-[#05161A]/30 p-4 transition-colors duration-200 hover:border-[#35D5D0]/30">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#6DA5C0]">
                                    Experience
                                </p>

                                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#F4FBFC]">
                                    {selectedApplication.experience}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-[#294D61]/40 bg-[#05161A]/30 p-4 transition-colors duration-200 hover:border-[#35D5D0]/30">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#6DA5C0]">
                                    Why do you want to become a seller?
                                </p>

                                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#F4FBFC]">
                                    {selectedApplication.reason}
                                </p>
                            </div>

                            {selectedApplication.portfolioUrl && (
                                <div className="rounded-2xl border border-[#294D61]/40 bg-[#05161A]/30 p-4 transition-colors duration-200 hover:border-[#35D5D0]/30">
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#6DA5C0]">
                                        Portfolio
                                    </p>

                                    <a
                                        href={selectedApplication.portfolioUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 break-all text-sm text-[#35D5D0] transition-all hover:gap-3 hover:underline"
                                    >
                                        {selectedApplication.portfolioUrl}
                                        <ExternalLink size={14} className="shrink-0" />
                                    </a>
                                </div>
                            )}

                            {selectedApplication.rejectionReason && (
                                <div className="rounded-2xl border border-red-400/25 bg-red-400/5 p-4 shadow-[0_8px_24px_-12px_rgba(248,113,113,0.4)]">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-red-300">
                                        Rejection Reason
                                    </p>

                                    <p className="mt-2 break-words text-sm leading-6 text-[#F4FBFC]">
                                        {selectedApplication.rejectionReason}
                                    </p>
                                </div>
                            )}

                            <div className="border-t border-[#294D61]/60 pt-4">
                                <p className="text-xs text-[#6DA5C0]">
                                    Applied on: {formatDate(selectedApplication.createdAt)}
                                </p>
                            </div>

                            {/* Actions */}
                            {selectedApplication.status === "pending" && (
                                <div className="flex flex-col gap-3 border-t border-[#294D61]/60 pt-5 sm:flex-row">
                                    <div className="relative flex-1">
                                        <button
                                            type="button"
                                            onClick={() => setApprovePopoverOpen((open) => !open)}
                                            disabled={actionLoading}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-5 py-3 text-sm font-semibold text-[#05161A] shadow-[0_8px_24px_-8px_rgba(53,213,208,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-8px_rgba(53,213,208,0.75)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                                        >
                                            <Check size={17} />
                                            Approve Application
                                        </button>

                                        {approvePopoverOpen && (
                                            <div className="absolute bottom-full left-1/2 z-[130] mb-3 w-72 max-w-[calc(100vw-3rem)] -translate-x-1/2 rounded-2xl border border-[#294D61]/70 bg-gradient-to-br from-[#072E33] via-[#0A2F38] to-[#072E33] p-4 text-[#F4FBFC] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)]">
                                                <p className="text-sm font-semibold text-[#F4FBFC]">
                                                    Confirm approval?
                                                </p>

                                                <p className="mt-1 text-xs leading-5 text-[#8DBBD2]">
                                                    Are you sure you want to approve this seller application?
                                                </p>

                                                <div className="mt-4 flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setApprovePopoverOpen(false)}
                                                        disabled={actionLoading}
                                                        className="rounded-lg border border-[#294D61] px-3.5 py-2 text-xs font-semibold text-[#B8D1D8] transition-colors hover:bg-[#05161A] hover:text-white disabled:opacity-50"
                                                    >
                                                        Cancel
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setApprovePopoverOpen(false);
                                                            handleApprove(selectedApplication._id);
                                                        }}
                                                        disabled={actionLoading}
                                                        className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-3.5 py-2 text-xs font-semibold text-[#05161A] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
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

                                    <button
                                        onClick={() => {
                                            setApprovePopoverOpen(false);
                                            setRejectingApplication(selectedApplication);
                                            setRejectionReason("");
                                        }}
                                        disabled={actionLoading}
                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-400/5 px-5 py-3 text-sm font-semibold text-red-400 transition-all duration-300 hover:-translate-y-0.5 hover:border-red-400/60 hover:bg-red-400/15 hover:shadow-[0_10px_24px_-10px_rgba(248,113,113,0.5)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                                    >
                                        <XCircle size={17} />
                                        Reject Application
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {rejectingApplication && (
                <div
                    className="fixed inset-0 z-[110] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
                    onClick={() => {
                        if (!actionLoading) {
                            setRejectingApplication(null);
                        }
                    }}
                >
                    <div
                        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto overflow-x-hidden rounded-t-3xl border border-red-400/20 bg-gradient-to-br from-[#072E33] via-[#0A2F38] to-[#072E33] p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] [scrollbar-width:thin] [scrollbar-color:#294D61_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#294D61] sm:rounded-3xl sm:p-7"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-red-400/10 blur-3xl" />

                        <div className="relative flex items-center justify-between gap-3">
                            <h2 className="text-lg font-bold tracking-tight text-[#F4FBFC]">
                                Reject Application
                            </h2>

                            <button
                                disabled={actionLoading}
                                onClick={() => setRejectingApplication(null)}
                                className="shrink-0 rounded-xl border border-transparent p-2 text-[#6DA5C0] transition-all duration-200 hover:rotate-90 hover:border-[#294D61] hover:bg-[#0C7075]/20 hover:text-white disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <p className="relative mt-2 text-sm leading-6 text-[#8DBBD2]">
                            Provide a reason so the applicant understands why
                            their application was rejected.
                        </p>

                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            rows={5}
                            placeholder="Write the rejection reason..."
                            className="relative mt-5 w-full resize-y rounded-xl border border-[#294D61] bg-[#05161A]/80 px-4 py-3 text-sm leading-6 text-[#F4FBFC] outline-none transition-all duration-200 placeholder:text-[#6DA5C0]/50 hover:border-red-400/40 focus:border-red-400/70 focus:bg-[#05161A] focus:ring-4 focus:ring-red-400/10 sm:px-5 sm:py-3.5 sm:text-base"
                        />

                        <div className="relative mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                onClick={() => setRejectingApplication(null)}
                                disabled={actionLoading}
                                className="rounded-xl border border-[#294D61] px-5 py-3 text-sm font-semibold text-[#B8D1D8] transition-all duration-200 hover:bg-[#05161A] hover:text-white active:scale-[0.98] disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleReject}
                                disabled={actionLoading || !rejectionReason.trim()}
                                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(239,68,68,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-8px_rgba(239,68,68,0.8)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                            >
                                {actionLoading && (
                                    <Loader2 size={17} className="animate-spin" />
                                )}
                                Confirm Rejection
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}