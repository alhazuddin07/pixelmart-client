"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

const inputClass =
    "peer h-12 w-full rounded-xl border border-white/10 bg-black/25 pl-11 pr-4 text-base text-[#F4FBFC] sm:text-sm placeholder:text-[#5E7E86] outline-none transition hover:border-white/20 focus:border-[#06C2D4] focus:ring-4 focus:ring-[#06C2D4]/15 disabled:opacity-60";

const iconClass =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5E7E86] transition peer-focus:text-[#06C2D4]";

export default function LoginPage() {
    const router = useRouter();
    const reduceMotion = useReducedMotion();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [spins, setSpins] = useState(0);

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
                // Wrong email or password: spin the card once more
                setSpins((count) => count + 1);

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
        <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#05161A] px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
            {/* Background (same as the 404 page) */}
            <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
            <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 h-64 w-64 rounded-full bg-teal-500/20 md:h-96 md:w-96 blur-[120px]" />
            <div aria-hidden className="pointer-events-none absolute -right-40 top-1/3 h-64 w-64 rounded-full bg-teal-500/20 md:h-96 md:w-96 blur-[120px]" />
            <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-64 w-full max-w-lg -translate-x-1/2 rounded-full bg-teal-300/10 blur-[100px]" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-400/40 to-transparent" />

            <div className="relative grid w-full max-w-6xl items-center gap-16 lg:grid-cols-2">
            {/* Desktop only brand panel */}
            <section className="hidden lg:block">
                <h2 className="font-heading text-5xl leading-tight text-[#F4FBFC] xl:text-6xl">
                    Pick up where you left off.
                </h2>
                <p className="mt-5 max-w-md text-lg text-[#94B4BC]">
                    Sign in to browse digital products on PixelMart.
                </p>
            </section>

            {/* Card with gradient border */}
            <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, rotate: reduceMotion ? 0 : spins * 360 }}
                transition={{
                    duration: 0.5,
                    ease: "easeOut",
                    rotate: { duration: 2, ease: "easeInOut" },
                }}
                className="relative mx-auto w-full max-w-md rounded-3xl md:max-w-lg lg:max-w-md lg:justify-self-end bg-gradient-to-b from-[#06C2D4]/60 via-white/10 to-white/5 p-px shadow-2xl shadow-cyan-950/60"
            >
                <div className="rounded-[calc(1.5rem-1px)] bg-[#072027]/90 px-5 py-7 backdrop-blur-xl sm:p-10 md:p-12 lg:p-10">

                    {/* Header */}
                    <div className="mb-8 text-center">
                        <Link href="/" className="font-heading text-2xl tracking-tight text-[#F4FBFC]">
                            Pixel<span className="text-[#06C2D4]">Mart</span>
                        </Link>
                        <h1 className="mt-6 font-heading text-2xl text-[#F4FBFC] sm:text-3xl">
                            Welcome back
                        </h1>
                        <p className="mt-2 text-sm text-[#94B4BC]">
                            Sign in to continue exploring PixelMart.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#D8EFF3]">
                                Email address
                            </label>
                            <div className="relative">
                                <input
                                    id="email"
                                    type="text"
                                    inputMode="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    disabled={loading}
                                    className={inputClass}
                                />
                                <Mail size={18} className={iconClass} />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#D8EFF3]">
                                Password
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
                                    className={`${inputClass} !pr-12`}
                                />
                                <Lock size={18} className={iconClass} />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={loading}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#799CA5] transition hover:text-[#06C2D4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#06C2D4] disabled:opacity-50"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <motion.button
                            type="submit"
                            disabled={loading}
                            whileTap={reduceMotion || loading ? undefined : { scale: 0.98 }}
                            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06C2D4] to-teal-300 font-semibold text-[#03161B] shadow-lg shadow-cyan-500/25 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06C2D4] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                "Sign in"
                            )}
                        </motion.button>
                    </form>

                    <p className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-[#94B4BC]">
                        Don&apos;t have an account?{" "}
                        <Link href="/sign-up" className="font-semibold text-[#06C2D4] hover:underline">
                            Create account
                        </Link>
                    </p>
                </div>
            </motion.div>
            </div>
        </main>
    );
}