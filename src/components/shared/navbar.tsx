"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Explore Products", href: "/products" },
  { name: "Become a Seller", href: "/dashboard/buyer/become-seller" },
  { name: "Categories", href: "/categories" },
  { name: "About", href: "/about" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSignOut = async () => {
    try {
      setSigningOut(true);

      await authClient.signOut();

      setIsMenuOpen(false);
      router.refresh();
      router.push("/sign-in");
    } finally {
      setSigningOut(false);
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="pointer-events-none sticky top-0 z-50 h-20">
      <div
        className={`pointer-events-auto relative mx-auto w-full transition-all duration-500 ease-out ${
          scrolled
            ? "max-w-6xl translate-y-3 px-3 sm:px-0"
            : "max-w-full px-0"
        }`}
      >
        <nav
          className={`transition-all duration-500 ease-out ${
            scrolled
              ? "h-16 rounded-full border border-[#2A8F94]/60 bg-[#0B3840]/80 shadow-[0_10px_40px_-10px_rgba(6,194,212,0.35)] backdrop-blur-xl"
              : "h-20 rounded-none border-b border-[#113D48] border-x-transparent border-t-transparent bg-[#04161B]/85 backdrop-blur-md"
          }`}
        >
          <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <div
                className={`flex items-center justify-center rounded-xl bg-linear-to-br from-[#06C2D4] to-[#19D4E6] text-[#03161B] shadow-md shadow-cyan-500/25 transition-all duration-500 ${
                  scrolled ? "h-9 w-9" : "h-10 w-10"
                }`}
              >
                <ShoppingBag size={scrolled ? 20 : 22} />
              </div>

              <span className="font-heading text-2xl font-normal tracking-tight text-[#F4FBFC]">
                Pixel<span className="text-[#06C2D4]">Mart</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => {
                const active = isActive(link.href);

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`relative rounded-full px-4 py-2 font-sans text-sm font-semibold transition-all duration-200 ${
                      active
                        ? "bg-[#06C2D4]/15 text-[#06C2D4]"
                        : "text-[#B8D3DA] hover:bg-[#0A2B34] hover:text-[#F4FBFC]"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* Desktop Auth */}
            <div className="hidden items-center gap-3 md:flex">
              {isPending ? (
                <div className="h-10 w-28 animate-pulse rounded-full bg-[#072027]" />
              ) : user ? (
                <>
                  <div className="relative">
                    <div className="absolute -inset-0.5 rounded-full bg-linear-to-br from-[#06C2D4] to-[#6DA5C0] opacity-60 blur-[2px]" />

                    <Avatar className="relative size-10 border-2 border-[#04161B]">
                      <AvatarImage
                        src={user.image ?? ""}
                        alt={user.name ?? "User avatar"}
                      />

                      <AvatarFallback className="bg-[#0A2B34] text-sm font-semibold text-[#06C2D4]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  <Link href="/dashboard">
                    <Button
                      type="button"
                      className="rounded-full bg-[#06C2D4] px-5 text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6]"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Button>
                  </Link>

                  <Button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    variant="outline"
                    className="rounded-full border-[#164652] bg-[#072027]/70 px-5 text-sm font-semibold text-[#E6F7F9] transition hover:border-[#06C2D4]/60 hover:bg-[#0A2B34] hover:text-[#E6F7F9] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LogOut size={16} />
                    {signingOut ? "Signing Out..." : "Sign Out"}
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/dashboard">
                    <Button
                      type="button"
                      className="rounded-full bg-[#06C2D4] px-5 text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6]"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Button>
                  </Link>

                  <Link
                    href="/sign-in"
                    className="rounded-full border border-[#164652] bg-[#072027]/70 px-5 py-2.5 text-sm font-semibold text-[#E6F7F9] transition hover:border-[#06C2D4]/60 hover:bg-[#0A2B34]"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/sign-up"
                    className="rounded-full bg-[#06C2D4] px-5 py-2.5 text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6]"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="rounded-full p-2 text-[#F4FBFC] transition hover:bg-[#0A2B34] md:hidden"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div
            className={`absolute left-0 right-0 top-full overflow-hidden border border-[#164652] bg-[#04161B]/95 p-4 shadow-2xl backdrop-blur-xl md:hidden ${
              scrolled
                ? "mx-3 mt-2 rounded-3xl sm:mx-0"
                : "mt-0 rounded-b-3xl border-x-0 border-t-0"
            }`}
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 font-sans text-sm font-semibold transition ${
                    isActive(link.href)
                      ? "bg-[#06C2D4]/15 text-[#06C2D4]"
                      : "text-[#B8D3DA] hover:bg-[#0A2B34] hover:text-[#F4FBFC]"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="mt-3 flex flex-col gap-3 border-t border-[#113D48] pt-4">
                {isPending ? (
                  <div className="h-10 w-full animate-pulse rounded-full bg-[#072027]" />
                ) : user ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-full bg-[#06C2D4] px-4 py-2.5 text-center text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6]"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="rounded-full border border-[#164652] bg-[#072027]/70 px-4 py-2.5 text-center text-sm font-semibold text-[#E6F7F9] transition hover:border-[#06C2D4]/60 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {signingOut ? "Signing Out..." : "Sign Out"}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-full bg-[#06C2D4] px-4 py-2.5 text-center text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6]"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Link>

                    <Link
                      href="/sign-in"
                      onClick={() => setIsMenuOpen(false)}
                      className="rounded-full border border-[#164652] bg-[#072027]/70 px-4 py-2.5 text-center text-sm font-semibold text-[#E6F7F9] transition hover:border-[#06C2D4]/60"
                    >
                      Sign In
                    </Link>

                    <Link
                      href="/sign-up"
                      onClick={() => setIsMenuOpen(false)}
                      className="rounded-full bg-[#06C2D4] px-4 py-2.5 text-center text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6]"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}