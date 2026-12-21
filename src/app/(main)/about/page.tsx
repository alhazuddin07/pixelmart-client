"use client";

import { motion, type Variants } from "motion/react";
import {
  ArrowRight,
  ShoppingBag,
  Users,
  ShieldCheck,
  Sparkles,
  Target,
  Eye,
  Download,
} from "lucide-react";
import Link from "next/link";

const highlights = [
  {
    icon: ShoppingBag,
    title: "Quality Digital Products",
    description:
      "Discover useful digital products created to make your everyday work easier.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Marketplace",
    description:
      "Enjoy a reliable marketplace experience with a focus on trust and security.",
  },
  {
    icon: Users,
    title: "Creator Community",
    description:
      "Connect talented creators with people looking for valuable digital resources.",
  },
  {
    icon: Download,
    title: "Easy Access",
    description:
      "Get access to your purchased digital products through a convenient experience.",
  },
];

// Animation variants (visual only)
const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const heroItem: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function AboutPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] text-[#F4FBFC]">
      {/* Background (same as Categories page) */}
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 -z-10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 -z-10 h-72 w-72 rounded-full bg-[#0F969C]/20 blur-[100px] sm:-left-40 sm:top-10 sm:h-96 sm:w-96 sm:blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-0 -z-10 h-72 w-72 rounded-full bg-[#35D5D0]/15 blur-[100px] sm:-right-32 sm:h-96 sm:w-96 sm:blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 -z-10 hidden h-80 w-80 -translate-x-1/2 rounded-full bg-[#0F969C]/10 blur-[140px] md:block"
      />

      {/* Hero Section */}
      <section className="relative px-4 py-24 sm:px-6 sm:py-32 lg:py-40">

        <motion.div
          variants={heroContainer}
          initial="hidden"
          animate="show"
          className="relative mx-auto max-w-5xl text-center"
        >
          <motion.span
            variants={heroItem}
            className="inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#35D5D0] shadow-lg shadow-[#35D5D0]/10 backdrop-blur-md sm:text-sm"
          >
            <Sparkles size={16} className="animate-pulse" />
            Get to Know Us
          </motion.span>

          <motion.h1
            variants={heroItem}
            className="mt-7 text-4xl font-black leading-[1.1] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
          >
            About{" "}
            <span className="bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
              PixelMart
            </span>
          </motion.h1>

          <motion.p
            variants={heroItem}
            className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#A8C5CA] sm:text-lg lg:text-xl lg:leading-9"
          >
            Your digital marketplace for discovering, buying, and selling
            creative digital products. We bring creators and customers
            together in one place.
          </motion.p>

          <motion.div variants={heroItem} className="mt-10">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="inline-block"
            >
              <Link
                href="/products"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-8 py-4 font-bold text-[#05161A] shadow-xl shadow-[#35D5D0]/25 transition-shadow duration-300 hover:shadow-2xl hover:shadow-[#35D5D0]/40"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Explore Products</span>
                <ArrowRight
                  size={18}
                  className="relative transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Introduction Section */}
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[3px] text-[#35D5D0] sm:text-sm">
              <span className="h-px w-8 bg-gradient-to-r from-[#35D5D0] to-transparent" />
              Who We Are
            </span>

            <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Making Digital Creativity{" "}
              <span className="bg-gradient-to-r from-[#35D5D0] to-[#6DA5C0] bg-clip-text text-transparent">
                More Accessible
              </span>
            </h2>

            <p className="mt-6 leading-8 text-[#A8C5CA]">
              PixelMart is a digital marketplace designed to connect talented
              creators with people who need quality digital resources. Our
              platform makes it easier to discover creative products and
              provides sellers with an opportunity to share their work.
            </p>

            <p className="mt-4 border-l-2 border-[#35D5D0]/40 pl-5 leading-8 text-[#A8C5CA]">
              We believe great digital products should be easy to discover,
              accessible to everyone, and valuable to the people who create
              and use them.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#072E33] via-[#0C7075]/80 to-[#072E33] p-8 shadow-2xl shadow-black/30 ring-1 ring-[#35D5D0]/10 sm:min-h-[380px]"
          >
            {/* Glow */}
            <div className="absolute h-64 w-64 rounded-full bg-[#35D5D0]/10 blur-3xl" />

            {/* Rotating rings */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute h-64 w-64 rounded-full border border-dashed border-[#35D5D0]/25 sm:h-80 sm:w-80"
            >
              {/* Dots on the outer circle */}
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#35D5D0] shadow-[0_0_14px_#35D5D0]" />
              <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#35D5D0]/70 shadow-[0_0_10px_#35D5D0]" />
              <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#6DE8E3]/80 shadow-[0_0_10px_#6DE8E3]" />
              <span className="absolute -right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#35D5D0]/60" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              animate={{ rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
              className="absolute h-44 w-44 rounded-full border border-[#35D5D0]/30 sm:h-56 sm:w-56"
            >
              {/* Dots on the inner circle */}
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#6DE8E3] shadow-[0_0_12px_#6DE8E3]" />
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#35D5D0] shadow-[0_0_14px_#35D5D0]" />
              <span className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#35D5D0]/70 shadow-[0_0_10px_#35D5D0]" />
            </motion.div>

            <div className="relative text-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-[#35D5D0]/40 bg-[#05161A]/60 shadow-[0_0_50px_#35D5D040] backdrop-blur-md"
              >
                <ShoppingBag size={48} className="text-[#35D5D0]" />
              </motion.div>
              <h3 className="mt-6 text-3xl font-black tracking-tight">
                PixelMart
              </h3>
              <p className="mt-2 text-sm text-[#C0E5E7]">
                Shop Smarter. Live Better.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="relative border-y border-white/5 bg-[#072E33]/30 px-4 py-16 backdrop-blur-[2px] sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#35D5D0] sm:text-sm">
              Our Purpose
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              Mission &amp; Vision
            </h2>
            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#35D5D0] to-[#0F969C]" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
            {[
              {
                icon: Target,
                title: "Our Mission",
                description:
                  "Our mission is to make digital products accessible while empowering creators to showcase and sell their work through a simple and reliable marketplace.",
              },
              {
                icon: Eye,
                title: "Our Vision",
                description:
                  "Our vision is to build a welcoming digital marketplace where creativity, innovation, and meaningful connections help creators and customers grow together.",
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0A3A40] to-[#05161A] p-7 shadow-xl shadow-black/20 transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/40 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.25)] sm:p-9"
              >
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#35D5D0]/10 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0] shadow-inner shadow-[#35D5D0]/10 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">
                  <item.icon size={28} />
                </div>
                <h3 className="relative mt-6 text-2xl font-bold tracking-tight">
                  {item.title}
                </h3>
                <p className="relative mt-4 leading-8 text-[#A8C5CA]">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#35D5D0] sm:text-sm">
              Why We Exist
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              What We Offer
            </h2>
            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#35D5D0] to-[#0F969C]" />
            <p className="mt-5 leading-7 text-[#A8C5CA]">
              Everything you need to explore digital creativity and connect
              with talented creators.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {highlights.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/80 to-[#072E33]/60 p-6 shadow-lg shadow-black/20 backdrop-blur transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_50px_-15px_rgba(53,213,208,0.25)]"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#35D5D0] group-hover:text-[#05161A]">
                  <item.icon size={25} />
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#A8C5CA]">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="px-4 pb-20 sm:px-6 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[#35D5D0]/30 bg-gradient-to-br from-[#072E33] via-[#0A4A50] to-[#0C7075]/70 px-5 py-14 text-center shadow-2xl shadow-[#0F969C]/10 sm:px-12 sm:py-20"
        >
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#35D5D0]/15 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1.2, 1, 1.2], opacity: [1, 0.6, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#0F969C]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] [background-size:26px_26px]"
          />

          <div className="relative">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/30 bg-[#05161A]/40 shadow-[0_0_40px_#35D5D030] backdrop-blur">
              <Users size={34} className="text-[#35D5D0]" />
            </div>

            <h2 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              Be Part of Our Community
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#C0DADD]">
              Whether you are looking for useful digital products or want to
              share your creativity with the world, PixelMart welcomes you.
              Start exploring and become part of our growing community.
            </p>

            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="mt-9 inline-block"
            >
              <Link
                href="/products"
                className="group inline-flex items-center gap-2 rounded-2xl bg-[#35D5D0] px-8 py-4 font-bold text-[#05161A] shadow-xl shadow-[#35D5D0]/25 transition-all duration-300 hover:bg-[#F4FBFC] hover:shadow-2xl hover:shadow-[#35D5D0]/40"
              >
                Start Exploring
                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}