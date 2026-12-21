
"use client";

import Link from "next/link";
import {
    motion,
    useReducedMotion,
    type MotionProps,
} from "motion/react";

// 8s loop: tana -> jora lagano -> shock -> pore jawa -> abar uthe dana
const T: number[] = [0, 0.1, 0.2, 0.32, 0.45, 0.52, 0.65, 0.74, 0.88, 1];

const H: number[] = [70, 55, 70, 40, 5, 78, 78, 70, 55, 70];
const Y: number[] = [0, 0, 0, 0, 0, -40, -46, 16, 16, 0];
const ZAP: number[] = [0, 0, 0, 0, 0, 1, 1, 0, 0, 0];

const frames = (
    fn: (h: number, y: number) => string
): string[] => H.map((h, i) => fn(h, Y[i]));

const cableL = frames(
    (h, y) => `M0 214 C90 214 ${150 - h} 214 ${200 - h} ${145 + y}`
);

const cableR = frames(
    (h, y) => `M400 214 C310 214 ${250 + h} 214 ${200 + h} ${145 + y}`
);

const arms = frames(
    (h, y) =>
        `M176 ${124 + y} L${200 - h} ${145 + y} M224 ${124 + y} L${200 + h} ${145 + y}`
);

const legs = frames(
    (h, y) =>
        `M188 ${168 + y} L184 ${210 + Math.min(y, 0)} M212 ${168 + y} L216 ${210 + Math.min(y, 0)}`
);

export default function NotFound() {
    const reducedMotion = useReducedMotion();
    const shouldReduceMotion = reducedMotion ?? false;

    const loop = {
        duration: 8,
        times: T,
        repeat: Infinity,
        ease: "easeInOut" as const,
    };

    const run = (
        key: string,
        values: (string | number)[]
    ): MotionProps => ({
        initial: { [key]: values[0] },
        animate: {
            [key]: shouldReduceMotion ? values[0] : values,
        },
        transition: loop,
    });

    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05161A] px-6 py-16 text-center text-white">
            <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />

            <div
                aria-hidden
                className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
            />

            <div
                aria-hidden
                className="pointer-events-none absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
            />

            <div
                aria-hidden
                className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[32rem] -translate-x-1/2 rounded-full bg-teal-300/10 blur-[100px]"
            />

            <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-400/40 to-transparent"
            />

            <h1 className="relative text-7xl font-bold tracking-tight sm:text-8xl">
                404
            </h1>

            <svg
                viewBox="0 0 400 240"
                className="relative my-4 w-full max-w-lg overflow-visible"
                fill="none"
                strokeLinecap="round"
                aria-hidden="true"
            >
                <path d="M30 222 H370" stroke="#134E4A" strokeWidth="2" />

                {/* shock-er alo */}
                <motion.circle
                    cx="200"
                    cy="100"
                    r="85"
                    fill="#5EEAD4"
                    filter="blur(28px)"
                    {...run("opacity", ZAP.map((z) => z * 0.45))}
                />

                <motion.path
                    stroke="#2DD4BF"
                    strokeWidth="4"
                    {...run("d", cableL)}
                />

                <motion.path
                    stroke="#2DD4BF"
                    strokeWidth="4"
                    {...run("d", cableR)}
                />

                <motion.path
                    stroke="#99F6E4"
                    strokeWidth="9"
                    {...run("d", legs)}
                />

                <motion.g {...run("y", Y)}>
                    <path d="M200 72 V56" stroke="#99F6E4" strokeWidth="4" />

                    <motion.circle
                        cx="200"
                        cy="52"
                        r="6"
                        {...run(
                            "fill",
                            ZAP.map((z) => (z ? "#FDE047" : "#2DD4BF"))
                        )}
                    />

                    <rect
                        x="170"
                        y="72"
                        width="60"
                        height="40"
                        rx="14"
                        fill="#CCFBF1"
                    />

                    <rect
                        x="178"
                        y="81"
                        width="44"
                        height="22"
                        rx="10"
                        fill="#05161A"
                    />

                    <motion.g
                        fill="#5EEAD4"
                        {...run("opacity", ZAP.map((z) => 1 - z))}
                    >
                        <circle cx="190" cy="92" r="4" />
                        <circle cx="210" cy="92" r="4" />
                    </motion.g>

                    <motion.path
                        d="M186 88l8 8m0-8l-8 8M206 88l8 8m0-8l-8 8"
                        stroke="#FDE047"
                        strokeWidth="2.5"
                        {...run("opacity", ZAP)}
                    />

                    <rect
                        x="176"
                        y="116"
                        width="48"
                        height="54"
                        rx="12"
                        fill="#14B8A6"
                    />

                    <circle cx="200" cy="140" r="8" fill="#05161A" />
                </motion.g>

                <motion.path
                    stroke="#99F6E4"
                    strokeWidth="7"
                    {...run("d", arms)}
                />

                {/* spark */}
                <motion.path
                    d="M200 20v-18M140 45l-15-13M260 45l15-13M125 105h-20M275 105h20M145 165l-16 12M255 165l16 12"
                    stroke="#FDE047"
                    strokeWidth="4"
                    {...run("opacity", ZAP)}
                />
            </svg>

            <h2 className="relative text-2xl font-semibold">
                Page Not Found
            </h2>

            <p className="relative mt-2 max-w-md text-teal-100/70">
                The link may be broken, or the page may have been removed.
            </p>

            <Link
                href="/"
                className="relative mt-6 rounded-lg bg-teal-500 px-6 py-3 font-medium text-[#05161A] transition hover:bg-teal-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
            >
                Back to Home
            </Link>
        </main>
    );
}
