"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Search,
  Sparkles,
  Layers3,
  Palette,
  Code2,
  PanelsTopLeft,
  Download,
} from "lucide-react";

const assetCards = [
  {
    title: "UI Design Kit",
    category: "UI/UX Design",
    icon: PanelsTopLeft,
    iconColor: "text-[#A78BFA]",
    glow: "group-hover:shadow-[0_20px_60px_-15px_rgba(167,139,250,0.45)]",
    background: "from-[#35245E]/90 to-[#172B45]/90",
    position: "top-2 right-4 md:right-8",
    delay: "0s",
  },
  {
    title: "Creative Assets",
    category: "Graphics & Design",
    icon: Palette,
    iconColor: "text-[#35D5D0]",
    glow: "group-hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.45)]",
    background: "from-[#124C50]/90 to-[#153442]/90",
    position: "top-36 left-0 md:left-4",
    delay: "1.2s",
  },
  {
    title: "Web Templates",
    category: "Development",
    icon: Code2,
    iconColor: "text-[#FBBF75]",
    glow: "group-hover:shadow-[0_20px_60px_-15px_rgba(251,191,117,0.4)]",
    background: "from-[#60402B]/90 to-[#253344]/90",
    position: "bottom-2 right-2 md:right-12",
    delay: "2.4s",
  },
];

const popularTags = ["UI Kits", "Templates", "Icons", "Mockups"];

// Scattered glowing dots across the hero background (visual only)
const glowDots = [
  {
    position: "left-[6%] top-[14%]",
    size: "h-2 w-2",
    color: "bg-[#35D5D0] shadow-[0_0_16px_#35D5D0]",
    delay: "0s",
    hide: "",
  },
  {
    position: "left-[46%] top-[8%]",
    size: "h-1.5 w-1.5",
    color: "bg-[#6DE8E3] shadow-[0_0_14px_#6DE8E3]",
    delay: "0.8s",
    hide: "hidden sm:block",
  },
  {
    position: "left-[3%] top-[48%]",
    size: "h-1.5 w-1.5",
    color: "bg-[#A78BFA] shadow-[0_0_14px_#A78BFA]",
    delay: "1.6s",
    hide: "",
  },
  {
    position: "left-[40%] bottom-[10%]",
    size: "h-2 w-2",
    color: "bg-[#35D5D0] shadow-[0_0_16px_#35D5D0]",
    delay: "2.2s",
    hide: "hidden md:block",
  },
  {
    position: "right-[5%] top-[10%]",
    size: "h-2.5 w-2.5",
    color: "bg-[#6DE8E3] shadow-[0_0_18px_#6DE8E3]",
    delay: "0.4s",
    hide: "",
  },
  {
    position: "right-[3%] top-[55%]",
    size: "h-1.5 w-1.5",
    color: "bg-[#FBBF75] shadow-[0_0_14px_#FBBF75]",
    delay: "1.2s",
    hide: "",
  },
  {
    position: "right-[18%] bottom-[7%]",
    size: "h-2 w-2",
    color: "bg-[#A78BFA] shadow-[0_0_16px_#A78BFA]",
    delay: "2.8s",
    hide: "hidden sm:block",
  },
  {
    position: "left-[24%] top-[30%]",
    size: "h-1 w-1",
    color: "bg-[#35D5D0] shadow-[0_0_10px_#35D5D0]",
    delay: "1.9s",
    hide: "hidden lg:block",
  },
  {
    position: "right-[32%] top-[22%]",
    size: "h-1 w-1",
    color: "bg-[#6DE8E3] shadow-[0_0_10px_#6DE8E3]",
    delay: "0.6s",
    hide: "hidden lg:block",
  },
];

export default function HeroSection() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");

  const goToProducts = (keyword: string) => {
    const value = keyword.trim();
    router.push(
      value ? `/products?search=${encodeURIComponent(value)}` : "/products"
    );
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goToProducts(searchTerm);
  };

  return (
    <section className="relative isolate overflow-hidden bg-[#05161A] text-[#F4FBFC]">
      {/* Background: grid + glows */}
      <div className="hero-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-[#0F969C]/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-[#35D5D0]/15 blur-[120px]" />
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#6DE8E3]/10 blur-[110px]" />

      {/* Scattered glowing dots */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {glowDots.map((dot, index) => (
          <span
            key={index}
            className={`absolute animate-pulse rounded-full ${dot.position} ${dot.size} ${dot.color} ${dot.hide}`}
            style={{ animationDelay: dot.delay, animationDuration: "3s" }}
          />
        ))}
      </div>

      <div className="mx-auto grid min-h-[680px] max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-10 lg:px-10 lg:py-24">
        {/* Left Content */}
        <div className="relative z-10 max-w-2xl">
          {/* Badge */}
          <div
            className="hero-fade-up mb-7 inline-flex items-center gap-2.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-2 pl-3 pr-4 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md"
            style={{ animationDelay: "0.05s" }}
          >
            <span className="relative flex h-2 w-2">
              <span className="hero-ping absolute inline-flex h-full w-full rounded-full bg-[#35D5D0]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#35D5D0]" />
            </span>
            Your Digital Marketplace
          </div>

          {/* Heading */}
          <h1
            className="hero-fade-up font-[family-name:var(--font-archivo-black)] text-4xl leading-[1.15] tracking-tight sm:text-5xl lg:text-[60px]"
            style={{ animationDelay: "0.15s" }}
          >
            Discover Digital
            <span className="hero-shimmer-text mt-2 block bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
              Products That
            </span>
            <span className="mt-2 block">Inspire You.</span>
          </h1>

          <p
            className="hero-fade-up mt-7 max-w-xl text-base leading-8 text-[#A5C1C9] sm:text-lg"
            style={{ animationDelay: "0.25s" }}
          >
            Explore premium templates, creative graphics, UI kits, and digital
            resources. Find the perfect assets to bring your next big idea to
            life.
          </p>

          {/* Search */}
          <div
            className="hero-fade-up"
            style={{ animationDelay: "0.35s" }}
          >
            <form
              onSubmit={handleSearch}
              className="group/search mt-9 flex flex-col gap-2 rounded-2xl border border-[#294D61] bg-[#072E33]/70 p-2 shadow-[0_15px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-300 focus-within:border-[#35D5D0]/60 focus-within:shadow-[0_0_0_4px_rgba(53,213,208,0.12),0_15px_50px_rgba(0,0,0,0.3)] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Search
                  className="shrink-0 text-[#6DA5C0] transition-colors group-focus-within/search:text-[#35D5D0]"
                  size={21}
                />

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search templates, graphics, UI kits..."
                  aria-label="Search digital products"
                  className="h-12 w-full min-w-0 bg-transparent text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0]"
                />
              </div>

              <button
                type="submit"
                className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-7 text-sm font-bold text-[#05161A] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#35D5D0]/30 active:scale-[0.98]"
              >
                {/* shine sweep */}
                <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/30 blur-md transition-all duration-700 group-hover:left-[150%]" />
                <span className="relative">Search Products</span>
                <ArrowRight
                  size={17}
                  className="relative transition-transform group-hover:translate-x-1"
                />
              </button>
            </form>

            {/* Popular tags */}
            <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2.5 sm:mt-4">
              <span className="w-full text-xs font-semibold uppercase tracking-wider text-[#6DA5C0] sm:w-auto sm:font-medium sm:normal-case sm:tracking-normal">
                Popular:
              </span>
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => goToProducts(tag)}
                  className="whitespace-nowrap rounded-full border border-[#294D61] bg-[#072E33]/50 px-3 py-1.5 text-xs font-medium text-[#A5C1C9] transition-all duration-200 hover:border-[#35D5D0]/50 hover:bg-[#35D5D0]/10 hover:text-[#35D5D0] active:scale-95 sm:py-1"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div
            className="hero-fade-up mt-7 flex flex-col items-start gap-4 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5"
            style={{ animationDelay: "0.45s" }}
          >
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[#35D5D0] transition-colors hover:text-[#6DE8E3]"
            >
              Explore All Products
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <span className="hidden h-5 w-px bg-[#294D61] sm:block" />

            <span className="flex items-center gap-2 text-sm text-[#8BAEB9]">
              <Download size={16} className="text-[#35D5D0]" />
              Instant Digital Downloads
            </span>
          </div>
        </div>

        {/* Right Visual Showcase */}
        <div
          className="hero-fade-up relative mx-auto h-[430px] w-full max-w-[540px] sm:h-[500px]"
          style={{ animationDelay: "0.3s" }}
        >
          {/* Main Glow */}
          <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0F969C]/25 blur-[90px]" />

          {/* Outer orbit ring */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="hero-spin relative h-[21rem] w-[21rem] rounded-full border border-dashed border-[#35D5D0]/20 sm:h-[26rem] sm:w-[26rem]">
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#35D5D0] shadow-[0_0_18px_#35D5D0]" />
              <span className="absolute -bottom-1 left-1/4 h-1.5 w-1.5 rounded-full bg-[#6DE8E3]/80 shadow-[0_0_10px_#6DE8E3]" />
              <span className="absolute -left-1 top-1/3 h-2 w-2 rounded-full bg-[#A78BFA] shadow-[0_0_14px_#A78BFA]" />
              <span className="absolute -right-1 top-2/3 h-2 w-2 rounded-full bg-[#FBBF75] shadow-[0_0_14px_#FBBF75]" />
              <span className="absolute -bottom-1 right-1/4 h-1 w-1 rounded-full bg-[#35D5D0] shadow-[0_0_8px_#35D5D0]" />
            </div>
          </div>

          {/* NEW: Middle orbit ring */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="hero-spin relative h-[18.5rem] w-[18.5rem] rounded-full border border-dotted border-[#6DE8E3]/25 [animation-duration:45s] sm:h-[23rem] sm:w-[23rem]">
              <span className="absolute -top-1 left-[28%] h-2 w-2 rounded-full bg-[#6DE8E3] shadow-[0_0_14px_#6DE8E3]" />
              <span className="absolute -bottom-1.5 left-[62%] h-2.5 w-2.5 rounded-full bg-[#35D5D0] shadow-[0_0_16px_#35D5D0]" />
              <span className="absolute -left-1 top-[68%] h-1.5 w-1.5 rounded-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />
              <span className="absolute -right-1 top-[30%] h-1.5 w-1.5 rounded-full bg-[#6DE8E3]/80 shadow-[0_0_10px_#6DE8E3]" />
            </div>
          </div>

          {/* Inner orbit ring */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="hero-spin-rev relative h-[16rem] w-[16rem] rounded-full border border-[#35D5D0]/10 sm:h-[20rem] sm:w-[20rem]">
              <span className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />
              <span className="absolute -left-1 top-1/4 h-1.5 w-1.5 rounded-full bg-[#35D5D0] shadow-[0_0_12px_#35D5D0]" />
              <span className="absolute -bottom-1 left-1/3 h-2 w-2 rounded-full bg-[#6DE8E3] shadow-[0_0_14px_#6DE8E3]" />
              <span className="absolute -top-1 right-1/4 h-1 w-1 rounded-full bg-[#FBBF75] shadow-[0_0_10px_#FBBF75]" />
            </div>
          </div>

          {/* NEW: Pulsing ring around the core */}
          <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 sm:h-56 sm:w-56">
            <span className="hero-ping absolute inset-0 rounded-full border border-[#35D5D0]/30" />
          </div>

          {/* Center Core */}
          <div className="absolute left-1/2 top-1/2 flex h-44 w-44 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#35D5D0]/25 bg-gradient-to-br from-[#0F969C]/40 to-[#072E33]/90 shadow-[0_0_80px_rgba(53,213,208,0.18)] backdrop-blur-xl sm:h-52 sm:w-52">
            <div className="absolute inset-3 rounded-full border border-white/5" />
            <Layers3
              size={84}
              strokeWidth={1}
              className="text-[#35D5D0] drop-shadow-[0_0_24px_rgba(53,213,208,0.5)]"
            />
          </div>

          {/* Floating Product Cards */}
          {assetCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className={`absolute ${card.position} z-10`}
              >
                <div
                  className={`hero-float group w-48 cursor-default rounded-2xl border border-white/10 bg-gradient-to-br ${card.background} p-4 shadow-2xl backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/40 ${card.glow} sm:w-56`}
                  style={{ animationDelay: card.delay }}
                >
                  <div className="relative mb-5 flex h-24 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/15">
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.06] to-transparent" />
                    <Icon
                      size={48}
                      strokeWidth={1.5}
                      className={`relative transition-transform duration-300 group-hover:scale-110 ${card.iconColor}`}
                    />
                  </div>

                  <p className="text-sm font-bold text-white">{card.title}</p>
                  <p className="mt-1 text-xs text-[#A5C1C9]">
                    {card.category}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Floating Badge */}
          <div className="absolute bottom-8 left-2 z-20 sm:bottom-10 sm:left-8">
            <div
              className="hero-float flex items-center gap-3 rounded-xl border border-[#35D5D0]/20 bg-[#072E33]/90 px-4 py-3 shadow-xl backdrop-blur-xl"
              style={{ animationDelay: "1.8s" }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#35D5D0]/10 text-[#35D5D0]">
                <Sparkles size={18} />
              </div>

              <div>
                <p className="text-xs font-bold text-[#F4FBFC]">
                  Creative Possibilities
                </p>
                <p className="mt-1 text-[10px] text-[#8BAEB9]">
                  All in one marketplace
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Border */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
    </section>
  );
}