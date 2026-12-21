"use client";

import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail, User, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";

import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload-image";

const inputClass =
    "peer h-12 w-full rounded-xl border border-white/10 bg-black/25 pl-11 pr-4 text-base text-[#F4FBFC] sm:text-sm placeholder:text-[#5E7E86] outline-none transition hover:border-white/20 focus:border-[#06C2D4] focus:ring-4 focus:ring-[#06C2D4]/15";

const iconClass =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5E7E86] transition peer-focus:text-[#06C2D4]";

const labelClass = "mb-2 block text-sm font-medium text-[#D8EFF3]";

const eyeClass =
    "absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#799CA5] transition hover:text-[#06C2D4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#06C2D4]";

const list = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } },
};

const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } },
};

export default function SignupPage() {
    const router = useRouter();
    const reduceMotion = useReducedMotion();

    const imageInputRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Clean up preview URL
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    // Handle image selection
    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setError("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WebP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5MB.");
            e.target.value = "";
            return;
        }

        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));

        console.log("Selected Profile Image:", {
            name: file.name,
            type: file.type,
            size: file.size,
        });
    };

    // Remove selected image
    const handleRemoveImage = () => {
        setSelectedFile(null);
        setPreviewUrl("");

        if (imageInputRef.current) {
            imageInputRef.current.value = "";
        }

        console.log("Profile image removed.");
    };

    // Signup handler
    const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");

        if (!name.trim() || !email.trim()) {
            setError("Please fill in all required fields.");
            return;
        }

        if (!selectedFile) {
            setError("Please select a profile photo.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (!/[A-Z]/.test(password)) {
            setError("Password must contain at least one uppercase letter.");
            return;
        }

        if (!/[a-z]/.test(password)) {
            setError("Password must contain at least one lowercase letter.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const imageUrl = await uploadImage(selectedFile);

            const { data, error: signupError } =
                await authClient.signUp.email({
                    name: name.trim(),
                    email: email.trim(),
                    password,
                    image: imageUrl,
                });

            console.log("Signup User:", data?.user);

            if (signupError) {
                console.error("Signup Failed:", signupError);

                setError(
                    signupError.message || "Signup failed. Please try again."
                );

                return;
            }

            console.log("Signup Successful!");

            router.push("/");
            router.refresh();

        } catch (err) {
            console.error("Signup Process Error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <MotionConfig reducedMotion="user">
        <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#05161A] px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
            {/* Background (same as the login page) */}
            <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
            <motion.div aria-hidden animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} className="pointer-events-none absolute -left-40 top-1/3 h-64 w-64 rounded-full bg-teal-500/20 blur-[120px] md:h-96 md:w-96" />
            <motion.div aria-hidden animate={{ x: [0, -40, 0], y: [0, -30, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} className="pointer-events-none absolute -right-40 top-1/3 h-64 w-64 rounded-full bg-teal-500/20 blur-[120px] md:h-96 md:w-96" />
            <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-64 w-full max-w-lg -translate-x-1/2 rounded-full bg-teal-300/10 blur-[100px]" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-400/40 to-transparent" />

            <div className="relative grid w-full max-w-6xl items-center gap-16 lg:grid-cols-2">
                {/* Desktop only brand panel */}
                <motion.section initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: "easeOut" }} className="hidden lg:block">
                    <h2 className="font-heading text-5xl leading-tight text-[#F4FBFC] xl:text-6xl">
                        Your PixelMart account starts here.
                    </h2>
                    <p className="mt-5 max-w-md text-lg text-[#94B4BC]">
                        Join PixelMart and explore digital products.
                    </p>
                </motion.section>

                {/* Card with gradient border */}
                <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative mx-auto w-full max-w-md rounded-3xl bg-gradient-to-b from-[#06C2D4]/60 via-white/10 to-white/5 p-px shadow-2xl shadow-cyan-950/60 md:max-w-lg lg:max-w-md lg:justify-self-end"
                >
                    <div className="rounded-[calc(1.5rem-1px)] bg-[#072027]/90 px-5 py-7 backdrop-blur-xl sm:p-10 md:p-12 lg:p-10">
                        {/* Header */}
                        <div className="mb-8 text-center">
                            <Link href="/" className="font-heading text-2xl tracking-tight text-[#F4FBFC]">
                                Pixel<span className="text-[#06C2D4]">Mart</span>
                            </Link>
                            <h1 className="mt-6 font-heading text-2xl text-[#F4FBFC] sm:text-3xl">
                                Create your account
                            </h1>
                        </div>

                        <motion.form onSubmit={handleSignup} variants={list} initial="hidden" animate="show" className="space-y-5">
                            {/* Name */}
                            <motion.div variants={item}>
                                <label htmlFor="name" className={labelClass}>Full name</label>
                                <div className="relative">
                                    <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" autoComplete="name" className={inputClass} required />
                                    <User size={18} className={iconClass} />
                                </div>
                            </motion.div>

                            {/* Email */}
                            <motion.div variants={item}>
                                <label htmlFor="email" className={labelClass}>Email address</label>
                                <div className="relative">
                                    <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" className={inputClass} required />
                                    <Mail size={18} className={iconClass} />
                                </div>
                            </motion.div>

                            {/* Profile Photo */}
                            <motion.div variants={item}>
                                <label htmlFor="image" className={labelClass}>Profile photo</label>
                                <input
                                    ref={imageInputRef}
                                    id="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageChange}
                                    className="w-full cursor-pointer rounded-xl border border-dashed border-white/15 bg-black/25 p-3 text-sm text-[#94B4BC] transition hover:border-[#06C2D4]/60 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#0B2E37] file:px-3 file:py-2 file:font-medium file:text-[#06C2D4]"
                                />
                                <p className="mt-2 text-xs text-[#799CA5]">JPG, PNG or WebP. Maximum size 5MB.</p>

                                <AnimatePresence>
                                {previewUrl && (
                                    <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} className="mt-4 flex items-center gap-4">
                                        <img src={previewUrl} alt="Profile preview" className="h-20 w-20 rounded-full border-2 border-[#06C2D4]/60 object-cover" />
                                        <button type="button" onClick={handleRemoveImage} className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 active:scale-95">
                                            <X size={14} strokeWidth={2.5} />
                                            Remove photo
                                        </button>
                                    </motion.div>
                                )}
                                </AnimatePresence>
                            </motion.div>

                            {/* Password */}
                            <motion.div variants={item}>
                                <label htmlFor="password" className={labelClass}>Password</label>
                                <div className="relative">
                                    <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" autoComplete="new-password" className={`${inputClass} !pr-12`} required />
                                    <Lock size={18} className={iconClass} />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className={eyeClass} aria-label={showPassword ? "Hide password" : "Show password"}>
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                <p className="mt-2 text-xs text-[#799CA5]">
                                    At least 6 characters, including uppercase and lowercase letters.
                                </p>
                            </motion.div>

                            {/* Confirm Password */}
                            <motion.div variants={item}>
                                <label htmlFor="confirmPassword" className={labelClass}>Confirm password</label>
                                <div className="relative">
                                    <input id="confirmPassword" type={showConfirm ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm your password" autoComplete="new-password" className={`${inputClass} !pr-12`} required />
                                    <Lock size={18} className={iconClass} />
                                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className={eyeClass} aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}>
                                        {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </motion.div>

                            {error && (
                                <motion.div
                                    key={error}
                                    role="alert"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1, x: [0, -10, 10, -6, 6, 0] }}
                                    transition={{ duration: 0.45 }}
                                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                                >
                                    {error}
                                </motion.div>
                            )}

                            <motion.button variants={item} whileHover={loading ? undefined : { scale: 1.02 }} whileTap={loading ? undefined : { scale: 0.97 }} type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06C2D4] to-teal-300 font-semibold text-[#03161B] shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
                                {loading && <Loader2 size={18} className="animate-spin" />}
                                {loading ? "Creating account..." : "Create account"}
                            </motion.button>
                        </motion.form>

                        <p className="mt-8 border-t border-white/10 pt-6 text-center text-sm text-[#94B4BC]">
                            Already have an account?{" "}
                            <Link href="/sign-in" className="font-semibold text-[#06C2D4] hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </main>
        </MotionConfig>
    );
}