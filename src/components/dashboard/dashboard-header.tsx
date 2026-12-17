
"use client";

import { authClient } from "@/lib/auth-client";
import { UserCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DashboardHeader() {
    const { data: session } = authClient.useSession();

    const user = session?.user;

    return (
        <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-[#294D61] bg-[#072E33]/95 px-6 py-4 backdrop-blur-md md:px-8">
            {/* Left Section */}
            {/* Left Section */}
            <div className="min-w-0 pl-10 lg:pl-0">
                <h1 className="font-(family-name:--font-archivo-black) text-2xl tracking-tight text-[#F4FBFC] sm:text-3xl md:text-4xl">
                    Welcome Back,{" "}
                    <span className="bg-linear-to-r from-[#35D5D0] to-[#6DA5C0] bg-clip-text text-transparent">
                        {user?.name?.split(" ")[0] || ""}
                    </span>
                </h1>
            </div>

            {/* Right Section */}
            <div className="flex shrink-0 items-center gap-3 md:gap-4">
                {/* User Information */}
                <div className="flex items-center gap-3 pl-3 md:pl-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#0F969C]/40 bg-[#0F969C]/15 text-[#35D5D0]">
                        {user?.image ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <Avatar size="lg">
                                    <AvatarImage
                                        src={session?.user.image ?? ""}
                                        alt="@shadcn" />
                                    <AvatarFallback>CN</AvatarFallback>
                                </Avatar>
                            </div>
                        ) : (
                            <UserCircle size={22} />
                        )}
                    </div>

                    <div className="hidden min-w-0 sm:block">
                        <p className="max-w-36 truncate text-sm font-semibold text-[#F4FBFC]">
                            {user?.name || "Loading..."}
                        </p>

                        <p className="max-w-36 truncate text-xs text-[#6DA5C0]">
                            {user?.email || ""}
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
}