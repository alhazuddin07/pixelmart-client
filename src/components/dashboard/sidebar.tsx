
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
    LayoutDashboard,
    Package,
    ShoppingBag,
    Heart,
    User,
    Users,
    ClipboardList,
    Plus,
    LogOut,
    Menu,
    X,
    Store,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

type Role = "buyer" | "seller" | "admin";

const menuItems: Record<
    Role,
    { label: string; href: string; icon: React.ElementType }[]
> = {
    buyer: [
        { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
        { label: "Browse Products", href: "/products", icon: ShoppingBag },
        { label: "My Orders", href: "/dashboard/buyer/orders", icon: Package },
        { label: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
        { label: "My Profile", href: "/dashboard/buyer/profile", icon: User },
        {
            label: "Become a Seller",
            href: "/dashboard/buyer/become-seller",
            icon: Store,
        },
    ],

    seller: [
        { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
        { label: "My Products", href: "/dashboard/seller/products", icon: Package },
        { label: "Add Product", href: "/dashboard/seller/add-product", icon: Plus },
        { label: "Orders", href: "/dashboard/seller/orders", icon: ClipboardList },
        { label: "My Profile", href: "/dashboard/seller/profile", icon: User },
    ],

    admin: [
        { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
        { label: "Manage Products", href: "/dashboard/admin/products", icon: Package },
        { label: "Manage Orders", href: "/dashboard/admin/orders", icon: ClipboardList },
    ],
};

export default function DashboardSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const [mobileOpen, setMobileOpen] = useState(false);
    const { data: session } = authClient.useSession();

    const role = (session?.user as { role?: string } | undefined)?.role as
        | Role
        | undefined;

    const items = role ? menuItems[role] : [];

    const handleSignOut = async () => {
        await authClient.signOut();
        router.replace("/sign-in");
    };

    return (
        <>
            {/* Mobile menu button */}
            <button
                onClick={() => setMobileOpen(true)}
                className="fixed left-4 top-4 z-50 rounded-lg border border-[#294D61] bg-[#072E33] p-2 text-[#F4FBFC] lg:hidden"
                aria-label="Open sidebar"
            >
                <Menu size={22} />
            </button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#294D61] bg-[#072E33] transition-transform duration-300 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0 ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                {/* Modern Logo */}
                <div className="flex h-20 items-center justify-between border-b border-[#294D61] px-6">
                    <Link href="/" className="group flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F969C] to-[#0C7075] shadow-lg shadow-[#0F969C]/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-[#0F969C]/40">
                            <ShoppingBag
                                size={23}
                                strokeWidth={2.3}
                                className="text-white"
                            />
                        </div>

                        <div className="flex flex-col">
                            <span className="font-(family-name:--font-archivo-black) text-xl tracking-tight text-[#F4FBFC]">
                                Pixel<span className="text-[#0F969C]">Mart</span>
                            </span>

                            <span className="text-[9px] font-semibold uppercase tracking-[2.5px] text-[#6DA5C0]">
                                Smart Shopping
                            </span>
                        </div>
                    </Link>

                    {/* Mobile Close */}
                    <button
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg p-2 text-[#6DA5C0] transition-colors hover:bg-[#0C7075]/20 hover:text-white lg:hidden"
                        aria-label="Close sidebar"
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* Role */}
                <div className="mx-5 mt-6 rounded-xl border border-[#294D61] bg-[#05161A] p-4">
                    <p className="text-xs uppercase tracking-wider text-[#6DA5C0]">
                        Dashboard Role
                    </p>

                    <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#0F969C]/40 bg-[#0F969C]/15 px-3 py-1.5 text-xs font-bold capitalize tracking-wide text-[#35D5D0]">
                        <span className="h-2 w-2 rounded-full bg-[#35D5D0]" />
                        {role || "Loading..."}
                    </span>
                </div>

                {/* Navigation */}
                <nav className="mt-7 flex-1 space-y-2 overflow-y-auto px-4">
                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#6DA5C0]">
                        Menu
                    </p>

                    {items.map((item) => {
                        const Icon = item.icon;

                        const isActive =
                            pathname === item.href ||
                            (item.href !== "/dashboard/buyer" &&
                                item.href !== "/dashboard/seller" &&
                                item.href !== "/dashboard/admin" &&
                                pathname.startsWith(`${item.href}/`));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                                    isActive
                                        ? "bg-[#0F969C] text-white shadow-lg shadow-[#0F969C]/20"
                                        : "text-[#B8D1D8] hover:bg-[#0C7075]/30 hover:text-white"
                                }`}
                            >
                                <Icon size={19} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="border-t border-[#294D61] p-4">
                    <button
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition-all duration-200 hover:border-red-500/40 hover:bg-red-500/20 hover:text-red-300"
                    >
                        <LogOut size={19} />
                        Sign Out
                    </button>
                </div>
            </aside>
        </>
    );
}
