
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
import { X } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/upload-image";

export default function SignupPage() {
    const router = useRouter();

    const imageInputRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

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
        <main className="flex min-h-screen items-center justify-center px-4 py-10">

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
                        Create Your Account
                    </h1>

                    <p className="mt-2 text-sm text-[#94B4BC]">
                        Join PixelMart and explore digital products.
                    </p>

                </div>

                {/* Signup Form */}
                <form onSubmit={handleSignup} className="space-y-5">

                    {/* Name */}
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-2 block text-sm font-medium text-[#D8EFF3]"
                        >
                            Full Name *
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            autoComplete="name"
                            className="w-full rounded-lg border border-[#13424E] bg-[#05181D] px-4 py-3 text-sm text-[#F4FBFC] placeholder:text-[#5E7E86] outline-none transition focus:border-[#06C2D4] focus:ring-2 focus:ring-[#06C2D4]/20"
                            required
                        />
                    </div>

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
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email address"
                            autoComplete="email"
                            className="w-full rounded-lg border border-[#13424E] bg-[#05181D] px-4 py-3 text-sm text-[#F4FBFC] placeholder:text-[#5E7E86] outline-none transition focus:border-[#06C2D4] focus:ring-2 focus:ring-[#06C2D4]/20"
                            required
                        />
                    </div>

                    {/* Profile Photo */}
                    <div>
                        <label
                            htmlFor="image"
                            className="mb-2 block text-sm font-medium text-[#D8EFF3]"
                        >
                            Profile Photo *
                        </label>

                        <input
                            ref={imageInputRef}
                            id="image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="w-full rounded-lg border border-[#13424E] bg-[#05181D] px-3 py-3 text-sm text-[#D8EFF3] file:mr-3 file:rounded-md file:border-0 file:bg-[#0B2E37] file:px-3 file:py-2 file:font-medium file:text-[#06C2D4]"
                        />

                        <p className="mt-2 text-xs text-[#799CA5]">
                            JPG, PNG or WebP. Maximum size 5MB.
                        </p>

                        {/* Image Preview */}
                        {previewUrl && (
                            <div className="mt-4 flex items-center gap-4">

                                <img
                                    src={previewUrl}
                                    alt="Profile preview"
                                    className="h-20 w-20 rounded-full border border-[#13424E] object-cover"
                                />

                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 shadow-sm transition-all duration-200 hover:border-red-400/50 hover:bg-red-500/20 hover:text-red-200 hover:shadow-md active:scale-95"
                                >
                                    <X size={14} strokeWidth={2.5} />
                                    Remove photo
                                </button>

                            </div>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-[#D8EFF3]"
                        >
                            Password *
                        </label>

                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password"
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-[#13424E] bg-[#05181D] px-4 py-3 text-sm text-[#F4FBFC] placeholder:text-[#5E7E86] outline-none transition focus:border-[#06C2D4] focus:ring-2 focus:ring-[#06C2D4]/20"
                            required
                        />

                        <p className="mt-2 text-xs text-[#799CA5]">
                            At least 6 characters, including uppercase and lowercase letters.
                        </p>
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block text-sm font-medium text-[#D8EFF3]"
                        >
                            Confirm Password *
                        </label>

                        <input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm your password"
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-[#13424E] bg-[#05181D] px-4 py-3 text-sm text-[#F4FBFC] placeholder:text-[#5E7E86] outline-none transition focus:border-[#06C2D4] focus:ring-2 focus:ring-[#06C2D4]/20"
                            required
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                            {error}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-full bg-[#06C2D4] py-3 font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                {/* Login Link */}
                <p className="mt-7 text-center text-sm text-[#94B4BC]">
                    Already have an account?{" "}

                    <Link
                        href="/sign-in"
                        className="font-semibold text-[#06C2D4] hover:underline"
                    >
                        Sign in
                    </Link>
                </p>

            </div>
        </main>
    );
}
