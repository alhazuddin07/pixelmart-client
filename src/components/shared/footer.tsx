"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaXTwitter,
} from "react-icons/fa6";

const linkGroups = [
  {
    title: "Explore",
    links: [
      { name: "Home", href: "/" },
      { name: "Products", href: "/products" },
      { name: "Categories", href: "/categories" },
      { name: "Creators", href: "/creators" },
    ],
  },
  {
    title: "Company",
    links: [{ name: "About", href: "/about" }],
  },
  {
    title: "Account",
    links: [
      { name: "Sign In", href: "/sign-in" },
      { name: "Get Started", href: "/sign-up" },
      { name: "Dashboard", href: "/dashboard" },
    ],
  },
];

const socials = [
  { name: "GitHub", href: "https://github.com", icon: FaGithub },
  { name: "X", href: "https://x.com", icon: FaXTwitter },
  { name: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { name: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
];

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-[#113D48] bg-[#05161A] text-[#F4FBFC]">
      {/* Background: same grid + glows as the hero */}
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-0 -z-10 h-96 w-96 rounded-full bg-[#0F969C]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-[#35D5D0]/10 blur-[120px]"
      />

      {/* Top accent line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-[1.6fr_1fr_1fr_1fr]"
        >
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#06C2D4] to-[#19D4E6] text-[#03161B] shadow-md shadow-cyan-500/25">
                <ShoppingBag size={22} />
              </div>

              <span className="font-heading text-2xl tracking-tight text-[#F4FBFC]">
                Pixel<span className="text-[#06C2D4]">Mart</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#A5C1C9]">
              Your digital marketplace for premium templates, creative
              graphics, UI kits and resources from talented creators.
            </p>

            <div className="mt-6 flex items-center gap-3">
              {socials.map(({ name, href, icon: Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#294D61] bg-[#072E33]/70 text-[#35D5D0] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#35D5D0]/60 hover:bg-[#35D5D0]/10 hover:shadow-[0_0_24px_-6px_#35D5D0]"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {/* Link groups */}
          {linkGroups.map((group) => (
            <div key={group.title}>
              <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0]">
                {group.title}
              </h3>

              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-sm text-[#A5C1C9] transition-colors duration-200 hover:text-[#35D5D0]"
                    >
                      <span className="h-px w-0 bg-[#35D5D0] transition-all duration-300 group-hover:w-3" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[#294D61]/60 pt-6 text-xs text-[#6DA5C0] sm:flex-row">
          <p>© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
          <p>Crafted for creators and buyers.</p>
        </div>
      </div>

      {/* Giant wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-6 select-none overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="-mb-[0.12em] text-center font-[family-name:var(--font-archivo-black)] text-[clamp(4rem,17.5vw,17rem)] leading-[0.85] tracking-tighter text-[#0C3A40]"
        >
          Pixel<span className="text-[#0F5A5F]">Mart</span>
        </motion.div>
      </div>
    </footer>
  );
}