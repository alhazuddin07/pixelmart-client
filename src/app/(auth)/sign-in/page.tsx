
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // Empty field validation
        if (!email.trim() || !password) {
            toast.add({
                title: "Missing Information",
                description: "Please enter your email and password.",
            });
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            toast.add({
                title: "Invalid Email",
                description: "Please enter a valid email address.",
            });
            return;
        }

        try {
            setLoading(true);

            const { data, error: loginError } =
                await authClient.signIn.email({
                    email: email.trim(),
                    password,
                });

            // Invalid email or password
            if (loginError) {
                toast.add({
                    title: "Login Failed",
                    description: "Invalid email or password.",
                });
                return;
            }

            if (!data?.user) {
                toast.add({
                    title: "Login Failed",
                    description: "Unable to verify your account. Please try again.",
                });
                return;
            }

            // Login success
            toast.add({
                title: "Login Successful",
                description: `Welcome back, ${data.user.name}!`,
            });

            router.push("/");
            router.refresh();

        } catch (error) {
            toast.add({
                title: "Something Went Wrong",
                description:
                    error instanceof Error
                        ? error.message
                        : "Unable to sign in. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#031216] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#113D48] bg-[#072027]/90 p-8 shadow-2xl shadow-cyan-950/40 backdrop-blur-md">

                {/* Header */}
                <div className="mb-8 text-center">
                    <Link
                        href="/"
                        className="font-heading text-3xl font-normal tracking-tight text-[#F4FBFC]"
                    >
                        Pixel<span className="text-[#06C2D4]">Mart</span>
                    </Link>

                    <h1 className="mt-5 font-heading text-2xl font-normal text-[#F4FBFC]">
                        Welcome Back!
                    </h1>

                    <p className="mt-2 text-sm text-[#94B4BC]">
                        Sign in to continue exploring PixelMart.
                    </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleLogin} className="space-y-5">

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium text-[#D8EFF3]"
                        >
                            Email Address *
                        </label>

                        <input
                            id="email"
                            type="text"
                            inputMode="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email address"
                            autoComplete="email"
                            disabled={loading}
                            className="w-full rounded-lg border border-[#13424E] bg-[#05181D] px-4 py-3 text-sm text-[#F4FBFC] placeholder:text-[#5E7E86] outline-none transition focus:border-[#06C2D4] focus:ring-2 focus:ring-[#06C2D4]/20 disabled:opacity-60"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-[#D8EFF3]"
                        >
                            Password *
                        </label>

                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                disabled={loading}
                                className="w-full rounded-lg border border-[#13424E] bg-[#05181D] px-4 py-3 pr-12 text-sm text-[#F4FBFC] placeholder:text-[#5E7E86] outline-none transition focus:border-[#06C2D4] focus:ring-2 focus:ring-[#06C2D4]/20 disabled:opacity-60"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={loading}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#799CA5] transition hover:text-[#06C2D4] disabled:opacity-50"
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPassword ? (
                                    <EyeOff size={19} />
                                ) : (
                                    <Eye size={19} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#06C2D4] py-3 font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Signing In...
                            </>
                        ) : (
                            "Sign In"
                        )}
                    </button>
                </form>

                {/* Signup Link */}
                <p className="mt-7 text-center text-sm text-[#94B4BC]">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/sign-up"
                        className="font-semibold text-[#06C2D4] hover:underline"
                    >
                        Create Account
                    </Link>
                </p>
            </div>
        </main>
    );
}