
import Link from "next/link";
import { XCircle } from "lucide-react";

export default function CheckoutCancelPage() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#294D61] bg-[#072E33] p-8 text-center">
        <XCircle
          size={64}
          className="mx-auto mb-5 text-red-400"
        />

        <h1 className="mb-3 text-2xl font-bold text-[#F4FBFC]">
          Payment Cancelled
        </h1>

        <p className="mb-7 text-sm leading-6 text-[#A8C2C8]">
          Your payment was not completed. No payment has been
          confirmed. You can return and try again.
        </p>

        <Link
          href="/"
          className="inline-flex rounded-lg bg-[#0F969C] px-6 py-3 font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
