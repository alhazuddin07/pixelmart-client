
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import DashboardLoading from "./loading";

export default function DashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    // User is not logged in
    if (!session?.user) {
      router.replace("/sign-in");
      return;
    }

    // Get logged-in user's role
    const role = (session.user as typeof session.user & { role?: string }).role;

    // Redirect according to role
    switch (role) {
      case "buyer":
        router.replace("/dashboard/buyer");
        break;

      case "seller":
        router.replace("/dashboard/seller");
        break;

      case "admin":
        router.replace("/dashboard/admin");
        break;

      default:
        router.replace("/unauthorized");
    }
  }, [session, isPending, router]);

  return <DashboardLoading />;
}