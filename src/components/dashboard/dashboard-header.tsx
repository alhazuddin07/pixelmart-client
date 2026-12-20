"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { ArrowLeft, UserCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DashboardHeader() {
    const { data: session, isPending } = authClient.useSession();

    const user = session?.user;
    const firstName = user?.name?.split(" ")[0] || "";
    const initials =
        user?.name
            ?.split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase() || "U";

    return (
        <header className="sticky top-0 z-20 border-b border-[#294D61]/70 bg-[#072E33]/80 backdrop-blur-xl">
            {/* Accent glow line */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#35D5D0]/60 to-transparent" />

            <div className="flex min-h-20 items-center justify-between px-6 py-4 md:px-8">
                {/* Left Section */}
                <div className="min-w-0 pl-10 lg:pl-0">
                    <h1 className="truncate font-(family-name:--font-archivo-black) text-2xl tracking-tight text-[#F4FBFC] sm:text-3xl md:text-4xl">
                        Welcome Back
                        {firstName && (
                            <>
                                ,{" "}
                                <span className="bg-linear-to-r from-[#35D5D0] to-[#6DA5C0] bg-clip-text text-transparent">
                                    {firstName}
                                </span>
                            </>
                        )}
                    </h1>
                </div>

                {/* Right Section */}
                <div className="flex shrink-0 items-center gap-3 md:gap-4">
                    {/* Back to Home */}
                    <Link
                        href="/"
                        className="group inline-flex items-center gap-2 rounded-full border border-[#0F969C]/40 bg-[#0F969C]/10 px-3 py-2 text-sm font-medium text-[#35D5D0] transition-all duration-200 hover:border-[#35D5D0]/70 hover:bg-[#0F969C]/25 hover:text-[#F4FBFC] hover:shadow-[0_0_20px_-4px_#35D5D0] sm:px-4"
                    >
                        <ArrowLeft
                            size={16}
                            className="transition-transform duration-200 group-hover:-translate-x-0.5"
                        />
                        <span className="hidden sm:inline">Back to Home</span>
                    </Link>

                    {/* Divider */}
                    <div className="hidden h-8 w-px bg-[#294D61] sm:block" />

                    {/* User Information */}
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            {/* Gradient ring */}
                            <div className="absolute -inset-0.5 rounded-full bg-linear-to-br from-[#35D5D0] to-[#6DA5C0] opacity-70 blur-[2px]" />
                            {user?.image ? (
                                <Avatar className="relative size-10 border-2 border-[#072E33]">
                                    <AvatarImage
                                        src={user.image}
                                        alt={user.name ?? "User avatar"}
                                    />
                                    <AvatarFallback className="bg-[#0F969C]/30 text-sm font-semibold text-[#35D5D0]">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                            ) : (
                                <div className="relative flex size-10 items-center justify-center rounded-full border-2 border-[#072E33] bg-[#0B3D44] text-[#35D5D0]">
                                    <UserCircle size={22} />
                                </div>
                            )}
                        </div>

                        <div className="hidden min-w-0 sm:block">
                            {isPending ? (
                                <div className="space-y-1.5">
                                    <div className="h-3.5 w-24 animate-pulse rounded bg-[#294D61]/60" />
                                    <div className="h-3 w-32 animate-pulse rounded bg-[#294D61]/40" />
                                </div>
                            ) : (
                                <>
                                    <p className="max-w-36 truncate text-sm font-semibold text-[#F4FBFC]">
                                        {user?.name}
                                    </p>
                                    <p className="max-w-36 truncate text-xs text-[#6DA5C0]">
                                        {user?.email}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}