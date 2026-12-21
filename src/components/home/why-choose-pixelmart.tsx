"use client";

import { motion } from "motion/react";
import {
  ShieldCheck,
  Download,
  Users,
  Sparkles,
  CreditCard,
  Headphones,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    description:
      "Shop with confidence through a secure purchasing experience designed to protect your transactions.",
  },
  {
    icon: Download,
    title: "Easy Digital Access",
    description:
      "Access your purchased digital products conveniently whenever you need them.",
  },
  {
    icon: Users,
    title: "Creative Community",
    description:
      "Discover talented creators and explore digital products from a growing community.",
  },
  {
    icon: Sparkles,
    title: "Quality Products",
    description:
      "Explore a variety of digital resources designed to support your creativity and productivity.",
  },
  {
    icon: CreditCard,
    title: "Simple Checkout",
    description:
      "Enjoy a convenient checkout experience when purchasing your favorite digital products.",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    description:
      "Get help when you need assistance with your marketplace experience.",
  },
];

export default function WhyChoosePixelMart() {
  return (
    <section className="relative isolate overflow-hidden bg-[#05161A] px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
      {/* Background */}
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-16 -z-10 h-72 w-72 rounded-full bg-[#0F969C]/20 blur-[100px] sm:h-96 sm:w-96 sm:blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-0 -z-10 h-72 w-72 rounded-full bg-[#35D5D0]/15 blur-[100px] sm:h-96 sm:w-96 sm:blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-56 w-[30rem] -translate-x-1/2 rounded-full bg-[#6DE8E3]/10 blur-[110px]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#35D5D0] shadow-lg shadow-[#35D5D0]/10 backdrop-blur-md sm:text-xs">
            <Sparkles size={15} className="animate-pulse" />
            The PixelMart Advantage
          </span>

          <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight text-[#F4FBFC] sm:text-4xl md:text-5xl lg:text-6xl">
            Why Choose{" "}
            <span className="bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
              PixelMart?
            </span>
          </h2>

          <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-[#35D5D0] to-[#0F969C]" />

          <p className="mt-5 text-sm leading-7 text-[#A8C5CA] sm:text-base sm:leading-8">
            More than a marketplace. We bring together creativity,
            convenience, and a better digital shopping experience.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -8 }}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/80 to-[#072E33]/60 p-6 shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.30)] sm:rounded-3xl sm:p-8"
            >
              {/* Top shine line */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

              {/* Corner glow */}
              <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#35D5D0]/10 blur-3xl transition-all duration-500 group-hover:bg-[#35D5D0]/20" />

              {/* Number watermark */}
              <span className="pointer-events-none absolute right-5 top-4 select-none text-5xl font-black leading-none text-white/[0.04] transition-colors duration-500 group-hover:text-[#35D5D0]/10 sm:text-6xl">
                {String(index + 1).padStart(2, "0")}
              </span>

              {/* Icon */}
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0] shadow-inner shadow-[#35D5D0]/10 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#35D5D0] group-hover:to-[#0F969C] group-hover:text-[#05161A] group-hover:shadow-lg group-hover:shadow-[#35D5D0]/30 sm:h-16 sm:w-16">
                <feature.icon size={27} />
              </div>

              <h3 className="relative mt-6 text-lg font-bold tracking-tight text-[#F4FBFC] transition-colors duration-300 group-hover:text-[#35D5D0] sm:text-xl">
                {feature.title}
              </h3>

              <p className="relative mt-3 text-sm leading-7 text-[#A8C5CA]">
                {feature.description}
              </p>

              {/* Bottom accent bar */}
              <div className="relative mt-6 h-0.5 w-10 rounded-full bg-gradient-to-r from-[#35D5D0] to-transparent transition-all duration-500 group-hover:w-full" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Border */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
    </section>
  );
}