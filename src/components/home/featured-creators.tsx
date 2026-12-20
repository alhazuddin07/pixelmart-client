"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Users,
  RefreshCw,
} from "lucide-react";

interface ICreator {
  _id: string;
  name: string;
  email: string;
  image?: string;
  approvedProductCount: number;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function FeaturedCreators() {
  const [creators, setCreators] = useState<ICreator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeaturedCreators = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_URL}/user/featured-creators`
      );

      if (!response.ok) {
        throw new Error("Failed to load featured creators.");
      }

      const result = await response.json();

      setCreators(result.data || []);
      setError("");
    } catch (err) {
      console.error("Featured creators error:", err);
      setError("Unable to load featured creators.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCreators = async () => {
      try {
        const response = await fetch(
          `${API_URL}/user/featured-creators`
        );

        if (!response.ok) {
          throw new Error("Failed to load featured creators.");
        }

        const result = await response.json();

        if (isMounted) {
          setCreators(result.data || []);
          setError("");
        }
      } catch (err) {
        console.error("Featured creators error:", err);

        if (isMounted) {
          setError("Unable to load featured creators.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadCreators();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden bg-[#05161A] px-4 py-20 text-[#F4FBFC] sm:px-6 lg:px-8 lg:py-28">
      {/* Background: same grid + glows as the hero */}
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-[#0F969C]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-[#35D5D0]/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#6DE8E3]/10 blur-[110px]"
      />

      {/* Top divider line (separates from the section above) */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
        >
          <div>
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-2 pl-3 pr-4 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md">
              <Users size={15} />
              Meet The Talent
            </div>

            <h2 className="font-[family-name:var(--font-archivo-black)] text-3xl leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
              Featured{" "}
              <span className="hero-shimmer-text bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
                Creators.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#A5C1C9] sm:text-base">
              Meet talented creators sharing valuable digital products
              with the PixelMart community.
            </p>
          </div>

          <Link
            href="/creators"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-5 py-2.5 text-sm font-bold text-[#35D5D0] backdrop-blur-md transition-all duration-300 hover:border-[#35D5D0]/60 hover:bg-[#35D5D0]/20 hover:text-[#6DE8E3] hover:shadow-[0_0_24px_-6px_#35D5D0]"
          >
            Meet All Creators

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-[#294D61]/60 bg-[#072E33]/50 p-6"
              >
                <div className="mx-auto mb-5 h-24 w-24 animate-pulse rounded-full bg-[#0C7075]/25" />
                <div className="mx-auto mb-3 h-4 w-1/2 animate-pulse rounded bg-[#294D61]/50" />
                <div className="mx-auto mb-5 h-3 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
                <div className="mx-auto h-10 w-full animate-pulse rounded-xl bg-[#294D61]/40" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 px-6 text-center backdrop-blur-md">
            <p className="mb-5 text-sm text-red-300">{error}</p>

            <button
              onClick={() => {
                setLoading(true);
                fetchFeaturedCreators();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && creators.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#294D61] bg-[#072E33]/40 px-6 text-center backdrop-blur-md">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
              <Users size={30} className="text-[#35D5D0]" />
            </div>

            <h3 className="text-xl font-bold text-[#F4FBFC]">
              No Creators Available Yet
            </h3>

            <p className="mt-2 text-sm text-[#A5C1C9]">
              Featured creators will appear here soon.
            </p>
          </div>
        )}

        {/* Creator Cards */}
        {!loading && !error && creators.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {creators.map((creator, index) => (
              <motion.div
                key={creator._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.1,
                }}
                whileHover={{ y: -8 }}
                className="group relative overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 p-6 text-center shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.35)]"
              >
                {/* Top shine line on hover */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                {/* Soft glow behind avatar */}
                <div className="pointer-events-none absolute left-1/2 top-4 h-32 w-32 -translate-x-1/2 rounded-full bg-[#35D5D0]/0 blur-[50px] transition-all duration-500 group-hover:bg-[#35D5D0]/20" />

                {/* Creator Image */}
                <div className="relative mx-auto mb-5 h-28 w-28">
                  {/* Gradient ring */}
                  <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-[#35D5D0] to-[#0F969C] opacity-60 blur-[3px] transition-opacity duration-300 group-hover:opacity-100" />

                  <div className="relative h-full w-full overflow-hidden rounded-full border-[3px] border-[#072E33] bg-[#0C7075]/30">
                    {creator.image ? (
                      <Image
                        src={creator.image}
                        alt={creator.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="112px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F969C]/40 to-[#072E33] text-4xl font-bold text-[#35D5D0]">
                        {creator.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Creator Info */}
                <h3 className="relative line-clamp-1 text-lg font-bold text-[#F4FBFC] transition-colors duration-300 group-hover:text-[#35D5D0]">
                  {creator.name}
                </h3>

                <p className="relative mx-auto mt-3 w-fit rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#A5C1C9]">
                  <span className="font-bold text-[#35D5D0]">
                    {creator.approvedProductCount}
                  </span>{" "}
                  {creator.approvedProductCount === 1
                    ? "Published Product"
                    : "Published Products"}
                </p>

                <Link
                  href={`/creators/${creator._id}`}
                  className="group/btn relative mt-6 flex items-center justify-center gap-2 rounded-xl border border-[#0F969C] bg-[#0F969C]/10 px-4 py-3 text-sm font-semibold text-[#35D5D0] transition-all duration-300 hover:border-transparent hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/25 active:scale-[0.98]"
                >
                  View Creator
                  <ArrowUpRight
                    size={16}
                    className="transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                  />
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}