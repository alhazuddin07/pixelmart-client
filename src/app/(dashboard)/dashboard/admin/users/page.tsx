
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Users,
    Search,
    RefreshCw,
    Loader2,
    ShieldCheck,
    Store,
    UserRound,
    Mail,
    CalendarDays,
    AlertCircle,
    ChevronDown,
} from "lucide-react";

import { toast } from "@/components/ui/toast";

interface IUser {
    _id: string;
    name: string;
    email: string;
    image?: string;
    role: "buyer" | "seller" | "admin";
    createdAt: string;
}

type RoleFilter = "all" | "buyer" | "seller" | "admin";

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE_URL.endsWith("/api/v1")
    ? API_BASE_URL
    : `${API_BASE_URL}/api/v1`;

export default function AdminUsersPage() {
    const [users, setUsers] = useState<IUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<RoleFilter>("all");

    const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

    const [pendingRoleChange, setPendingRoleChange] = useState<{
        userId: string;
        userName: string;
        currentRole: IUser["role"];
        newRole: IUser["role"];
    } | null>(null);

    // Fetch users
    const fetchUsers = useCallback(async (): Promise<IUser[]> => {
        const response = await fetch(`${API_URL}/user`, {
            credentials: "include",
            cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to load users.");
        }

        return Array.isArray(result.data) ? result.data : [];
    }, []);

    // Initial loading
    useEffect(() => {
        let ignore = false;

        const loadUsers = async () => {
            try {
                const data = await fetchUsers();

                if (!ignore) {
                    setUsers(data);
                }
            } catch (error) {
                if (!ignore) {
                    toast.add({
                        title: "Error",
                        description:
                            error instanceof Error
                                ? error.message
                                : "Failed to load users.",
                    });
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        void loadUsers();

        return () => {
            ignore = true;
        };
    }, [fetchUsers]);

    // Statistics
    const stats = useMemo(() => ({
        total: users.length,
        buyers: users.filter((user) => user.role === "buyer").length,
        sellers: users.filter((user) => user.role === "seller").length,
        admins: users.filter((user) => user.role === "admin").length,
    }), [users]);

    // Search and filter
    const filteredUsers = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                user.name?.toLowerCase().includes(searchValue) ||
                user.email?.toLowerCase().includes(searchValue);

            const matchesRole =
                filter === "all" || user.role === filter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, filter]);

    const handleRoleChange = async () => {
        if (!pendingRoleChange) return;

        const { userId, userName, newRole } = pendingRoleChange;

        try {
            setUpdatingUserId(userId);

            const response = await fetch(
                `${API_URL}/user/${userId}/role`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ role: newRole }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to update user role.");
            }

            setUsers((previousUsers) =>
                previousUsers.map((user) =>
                    user._id === userId
                        ? { ...user, role: newRole }
                        : user
                )
            );

            toast.add({
                title: "Role Updated",
                description: `${userName}'s role changed to ${newRole}.`,
            });

            setPendingRoleChange(null);
        } catch (error) {
            toast.add({
                title: "Update Failed",
                description:
                    error instanceof Error
                        ? error.message
                        : "Unable to update user role.",
            });
        } finally {
            setUpdatingUserId(null);
        }
    };

    // Refresh
    const handleRefresh = async () => {
        setLoading(true);

        try {
            const data = await fetchUsers();
            setUsers(data);

            toast.add({
                title: "Success",
                description: "Users list refreshed successfully.",
            });
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Failed to refresh users.",
            });
        } finally {
            setLoading(false);
        }
    };

    // Format date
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

    // Role style
    const getRoleStyle = (role: IUser["role"]) => {
        switch (role) {
            case "admin":
                return "border-purple-400/25 bg-purple-400/10 text-purple-300";
            case "seller":
                return "border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0]";
            default:
                return "border-blue-400/25 bg-blue-400/10 text-blue-300";
        }
    };

    const statCards = [
        {
            label: "Total Users",
            value: stats.total,
            icon: Users,
            color: "text-[#35D5D0]",
            bg: "bg-[#35D5D0]/10",
        },
        {
            label: "Buyers",
            value: stats.buyers,
            icon: UserRound,
            color: "text-blue-400",
            bg: "bg-blue-400/10",
        },
        {
            label: "Sellers",
            value: stats.sellers,
            icon: Store,
            color: "text-emerald-400",
            bg: "bg-emerald-400/10",
        },
        {
            label: "Admins",
            value: stats.admins,
            icon: ShieldCheck,
            color: "text-purple-400",
            bg: "bg-purple-400/10",
        },
    ];

    return (
        <div className="mx-auto w-full min-w-0 max-w-none space-y-6 overflow-x-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">

            {/* Header */}
            <section className="relative min-w-0 overflow-hidden rounded-3xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A353B] via-[#072E33] to-[#051B24] p-5 shadow-xl shadow-black/20 sm:p-7">
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#35D5D0]/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#35D5D0]/25 bg-[#0F969C]/15 shadow-lg shadow-[#35D5D0]/10">
                            <Users className="h-7 w-7 text-[#35D5D0]" />
                        </div>

                        <div className="min-w-0">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0]">
                                Administration
                            </p>

                            <h1 className="font-(family-name:--font-archivo-black) text-2xl tracking-tight text-[#F4FBFC] sm:text-3xl">
                                Manage Users
                            </h1>

                            <p className="mt-2 text-sm leading-6 text-[#8DBBD2]">
                                View and monitor all registered marketplace users.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-[#294D61] bg-[#05161A]/50 px-5 py-3 text-sm font-semibold text-[#B8D1D8] transition hover:border-[#35D5D0]/50 hover:text-[#35D5D0] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
                {statCards.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="min-w-0 rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A3037] to-[#07242C] p-5 shadow-lg shadow-black/10 transition-all hover:-translate-y-1 hover:border-[#35D5D0]/30"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-medium text-[#8DBBD2]">
                                    {stat.label}
                                </p>

                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}>
                                    <Icon size={20} className={stat.color} />
                                </div>
                            </div>

                            <p className="mt-4 text-3xl font-bold text-[#F4FBFC]">
                                {loading ? "—" : stat.value}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Users Section */}
            <section className="min-w-0 overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#07252D]/80 shadow-xl shadow-black/20">

                {/* Toolbar */}
                <div className="space-y-4 border-b border-[#294D61]/50 p-4 sm:p-6">
                    <div>
                        <h2 className="flex items-center gap-2 text-lg font-semibold text-[#F4FBFC] sm:text-xl">
                            <Users size={19} className="text-[#35D5D0]" />
                            All Users
                        </h2>

                        <p className="mt-1 text-sm text-[#8DBBD2]">
                            Search and filter registered marketplace users.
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
                            placeholder="Search users by name or email..."
                            className="block box-border h-12 w-full min-w-0 rounded-xl border border-[#294D61] bg-[#05161A]/70 pl-11 pr-4 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/60 focus:border-[#35D5D0]/70 focus:ring-4 focus:ring-[#35D5D0]/10"
                        />
                    </div>

                    {/* Role Filters */}
                    <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                        {(["all", "buyer", "seller", "admin"] as const).map((role) => (
                            <button
                                key={role}
                                type="button"
                                onClick={() => setFilter(role)}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold capitalize transition-all ${filter === role
                                    ? "bg-gradient-to-r from-[#0F969C] to-[#35D5D0] text-[#05161A] shadow-lg shadow-[#35D5D0]/10"
                                    : "border border-[#294D61] bg-[#05161A]/40 text-[#8DBBD2] hover:border-[#35D5D0]/50 hover:text-[#35D5D0]"
                                    }`}
                            >
                                {role === "all" ? "All Users" : role}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <Loader2 className="h-10 w-10 animate-spin text-[#35D5D0]" />
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#294D61]/50 bg-[#05161A]/50">
                            {users.length === 0 ? (
                                <AlertCircle className="h-8 w-8 text-[#6DA5C0]" />
                            ) : (
                                <Search className="h-8 w-8 text-[#6DA5C0]" />
                            )}
                        </div>

                        <h3 className="font-semibold text-[#F4FBFC]">
                            {users.length === 0
                                ? "No users found"
                                : "No matching users"}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-[#8DBBD2]">
                            {users.length === 0
                                ? "There are no registered users to display."
                                : "Try changing your search term or selected role filter."}
                        </p>
                    </div>
                ) : (
                    <div className="w-full min-w-0 overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left">
                            <thead>
                                <tr className="border-b border-[#294D61]/50 bg-[#05161A]/40 text-xs uppercase tracking-wider text-[#6DA5C0]">
                                    <th className="px-5 py-4 font-semibold">
                                        User
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Email
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Role
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Joined Date
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr
                                        key={user._id}
                                        className="border-b border-[#294D61]/30 transition-colors last:border-0 hover:bg-[#35D5D0]/[0.035]"
                                    >
                                        {/* User */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#294D61] bg-[#05161A]">
                                                    {user.image ? (
                                                        <img
                                                            src={user.image}
                                                            alt={user.name}
                                                            className="h-full w-full object-cover"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                        />
                                                    ) : (
                                                        <span className="text-sm font-bold text-[#35D5D0]">
                                                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="min-w-0 max-w-[200px]">
                                                    <p className="truncate font-semibold text-[#F4FBFC]">
                                                        {user.name || "Unnamed User"}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#6DA5C0]">
                                                        ID: {user._id?.slice(-8) || "N/A"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Email */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-sm text-[#B8D1D8]">
                                                <Mail
                                                    size={15}
                                                    className="shrink-0 text-[#6DA5C0]"
                                                />
                                                <span className="max-w-[250px] truncate">
                                                    {user.email}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Role */}
                                        <td className="px-5 py-4">
                                            <div className="relative w-36">
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => {
                                                        const newRole = e.target.value as IUser["role"];

                                                        if (newRole === user.role) return;

                                                        setPendingRoleChange({
                                                            userId: user._id,
                                                            userName: user.name,
                                                            currentRole: user.role,
                                                            newRole,
                                                        });
                                                    }}
                                                    disabled={
                                                        updatingUserId === user._id ||
                                                        pendingRoleChange !== null
                                                    }
                                                    className={`w-full appearance-none rounded-xl border px-3 py-2.5 pr-9 text-xs font-semibold capitalize outline-none transition-all disabled:cursor-not-allowed disabled:opacity-60 ${getRoleStyle(user.role)} focus:border-[#35D5D0] focus:ring-2 focus:ring-[#35D5D0]/20`}
                                                >
                                                    <option value="buyer" className="bg-[#07252D] text-blue-300">
                                                        Buyer
                                                    </option>

                                                    <option value="seller" className="bg-[#07252D] text-[#35D5D0]">
                                                        Seller
                                                    </option>

                                                    <option value="admin" className="bg-[#07252D] text-purple-300">
                                                        Admin
                                                    </option>
                                                </select>

                                                {updatingUserId === user._id ? (
                                                    <Loader2
                                                        size={14}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin"
                                                    />
                                                ) : (
                                                    <ChevronDown
                                                        size={14}
                                                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                                                    />
                                                )}
                                            </div>

                                            {/* Confirmation Popover */}
                                            {pendingRoleChange?.userId === user._id && (
                                                <div className="relative z-50">
                                                    <div className="absolute left-0 top-2 w-64 rounded-2xl border border-[#35D5D0]/25 bg-[#082A32] p-4 shadow-2xl shadow-black/50">
                                                        <div className="mb-3">
                                                            <p className="text-sm font-semibold text-[#F4FBFC]">
                                                                Confirm Role Change
                                                            </p>

                                                            <p className="mt-1 text-xs leading-5 text-[#8DBBD2]">
                                                                Change {user.name}&apos;s role from{" "}
                                                                <span className="font-semibold capitalize text-[#F4FBFC]">
                                                                    {pendingRoleChange.currentRole}
                                                                </span>{" "}
                                                                to{" "}
                                                                <span className="font-semibold capitalize text-[#35D5D0]">
                                                                    {pendingRoleChange.newRole}
                                                                </span>
                                                                ?
                                                            </p>
                                                        </div>

                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setPendingRoleChange(null)}
                                                                disabled={updatingUserId === user._id}
                                                                className="rounded-lg border border-[#294D61] px-3 py-2 text-xs font-semibold text-[#B8D1D8] transition hover:bg-[#294D61]/40 disabled:opacity-50"
                                                            >
                                                                Cancel
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={handleRoleChange}
                                                                disabled={updatingUserId === user._id}
                                                                className="flex items-center gap-2 rounded-lg bg-[#0F969C] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {updatingUserId === user._id ? (
                                                                    <>
                                                                        <Loader2 size={13} className="animate-spin" />
                                                                        Updating
                                                                    </>
                                                                ) : (
                                                                    "Confirm"
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </td>

                                        {/* Joined Date */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-sm text-[#B8D1D8]">
                                                <CalendarDays
                                                    size={15}
                                                    className="shrink-0 text-[#6DA5C0]"
                                                />
                                                {formatDate(user.createdAt)}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Footer */}
                <div className="border-t border-[#294D61]/40 px-5 py-4 text-xs text-[#6DA5C0]">
                    Showing {filteredUsers.length} of {users.length} users
                </div>
            </section>
        </div>
    );
}
