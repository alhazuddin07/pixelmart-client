
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingBag } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await authClient.signOut();
      setIsMenuOpen(false);
      router.refresh();
      router.push('/sign-in')
    } finally {
      setSigningOut(false);
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { name: "Categories", href: "/categories" },
    { name: "About", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#113D48] bg-[#04161B]/85 backdrop-blur-md">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#06C2D4] text-[#03161B] shadow-md shadow-cyan-500/25">
            <ShoppingBag size={22} />
          </div>

          <span className="font-heading text-2xl font-normal tracking-tight text-[#F4FBFC]">
            Pixel<span className="text-[#06C2D4]">Mart</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="font-sans text-sm font-semibold text-[#B8D3DA] transition hover:text-[#06C2D4]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-[#072027]" />
          ) : session?.user ? (
            <div className="flex gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Avatar size="lg">
                  <AvatarImage
                    src={session.user.image ?? ""}
                    alt="@shadcn" />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
              </div>

              <Link
                href={'/dashboard'}
              >
                <Button
                  type="button"
                  className="rounded-full bg-[#06C2D4] px-5 py-5 text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Dashboard
                </Button>
              </Link>
              
              <Button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="rounded-full bg-[#06C2D4] px-5 py-5 text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {signingOut ? "Signing Out..." : "Sign Out"}
              </Button>
            </div>

          ) : (
            <>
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
          className="rounded-lg p-2 text-[#F4FBFC] transition hover:bg-[#0A2B34] md:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="border-t border-[#113D48] bg-[#04161B]/95 px-4 py-5 shadow-lg backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="font-sans text-sm font-semibold text-[#B8D3DA] transition hover:text-[#06C2D4]"
              >
                {link.name}
              </Link>
            ))}

            <div className="flex flex-col gap-3 border-t border-[#113D48] pt-4">
              {isPending ? (
                <div className="h-10 w-full animate-pulse rounded-full bg-[#072027]" />
              ) : session?.user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="rounded-full bg-[#06C2D4] px-4 py-2.5 text-center text-sm font-semibold text-[#03161B] shadow-md shadow-cyan-500/25 transition hover:bg-[#19D4E6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {signingOut ? "Signing Out..." : "Sign Out"}
                </button>
              ) : (
                <>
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
    </header>
  );
}
