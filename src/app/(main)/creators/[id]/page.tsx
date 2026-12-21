"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  Package,
  RefreshCw,
  UserRound,
} from "lucide-react";

interface ICreatorProduct {
  _id: string;
  name: string;
  shortDescription?: string;
  thumbnailImage?: string;
  regularPrice: number;
  discountPrice?: number;
  fileType?: string;
  createdAt: string;
}

interface ICreator {
  _id: string;
  name: string;
  image?: string;
  createdAt: string;
  approvedProductCount: number;
  products: ICreatorProduct[];
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

export default function CreatorDetailsPage() {
  const params = useParams<{ id: string }>();
  const creatorId = params.id;

  const [creator, setCreator] = useState<ICreator | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCreator = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/user/creators/${creatorId}`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load creator details."
        );
      }

      setCreator(result.data);
    } catch (err) {
      console.error("Creator details error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load creator details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadCreator = async () => {
      try {
        const response = await fetch(
          `${API_URL}/user/creators/${creatorId}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load creator details."
          );
        }

        if (isMounted) {
          setCreator(result.data);
          setError("");
        }
      } catch (err) {
        console.error("Creator details error:", err);

        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load creator details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadCreator();

    return () => {
      isMounted = false;
    };
  }, [creatorId]);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] px-4 py-12 text-[#F4FBFC] sm:px-6 lg:px-8 lg:py-16">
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

      <div className="relative mx-auto max-w-7xl">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            href="/creators"
            className="group mb-8 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 px-4 py-2 text-sm font-semibold text-[#35D5D0] backdrop-blur-md transition-all duration-300 hover:border-[#35D5D0]/60 hover:bg-[#35D5D0]/20 hover:shadow-[0_0_24px_-6px_#35D5D0]"
          >
            <ArrowLeft
              size={17}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            Back to Creators
          </Link>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div>
            <div className="rounded-3xl border border-[#294D61]/60 bg-[#072E33]/50 p-8 sm:p-12">
              <div className="mx-auto h-32 w-32 animate-pulse rounded-full bg-[#0C7075]/25" />
              <div className="mx-auto mt-6 h-4 w-32 animate-pulse rounded-full bg-[#294D61]/40" />
              <div className="mx-auto mt-4 h-8 w-56 animate-pulse rounded bg-[#294D61]/50" />
              <div className="mx-auto mt-4 h-4 w-72 max-w-full animate-pulse rounded bg-[#294D61]/30" />
              <div className="mx-auto mt-8 h-16 w-44 animate-pulse rounded-2xl bg-[#294D61]/40" />
            </div>

            <div className="mt-14 h-7 w-56 animate-pulse rounded bg-[#294D61]/50" />

            <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/50"
                >
                  <div className="aspect-[4/3] animate-pulse bg-[#0C7075]/15" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/4 animate-pulse rounded bg-[#294D61]/50" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-[#294D61]/50" />
                    <div className="h-3 w-full animate-pulse rounded bg-[#294D61]/30" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-red-500/30 bg-red-500/10 px-6 text-center backdrop-blur-md">
            <p className="mb-5 text-sm text-red-300">{error}</p>

            <button
              onClick={fetchCreator}
              className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && creator && (
          <>
            {/* Creator Profile */}
            <motion.section
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#072E33]/60 px-6 py-14 text-center shadow-[0_20px_60px_-15px_rgba(53,213,208,0.25)] backdrop-blur-xl sm:px-12"
            >
              {/* Top shine line */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/60 to-transparent" />

              {/* Glow behind avatar */}
              <div className="pointer-events-none absolute left-1/2 top-6 h-56 w-56 -translate-x-1/2 rounded-full bg-[#35D5D0]/15 blur-[80px]" />

              {/* Avatar */}
              <div className="relative mx-auto mb-7 h-32 w-32">
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-br from-[#35D5D0] to-[#0F969C] opacity-80 blur-[4px]" />

                <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-[#072E33] bg-[#0C7075]/30">
                  {creator.image ? (
                    <Image
                      src={creator.image}
                      alt={creator.name}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F969C]/40 to-[#072E33] text-5xl font-bold text-[#35D5D0]">
                      {creator.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-2 pl-3 pr-4 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="hero-ping absolute inline-flex h-full w-full rounded-full bg-[#35D5D0]" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#35D5D0]" />
                </span>
                PixelMart Creator
              </div>

              <h1 className="relative font-[family-name:var(--font-archivo-black)] text-3xl leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
                <span className="hero-shimmer-text bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
                  {creator.name}
                </span>
              </h1>

              <p className="relative mx-auto mt-5 max-w-xl text-sm leading-7 text-[#A5C1C9] sm:text-base">
                Explore digital products published by this creator on
                PixelMart.
              </p>

              <div className="relative mt-8 inline-flex items-center gap-4 rounded-2xl border border-[#35D5D0]/20 bg-[#05161A]/60 px-6 py-4 backdrop-blur-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
                  <Package size={22} className="text-[#35D5D0]" />
                </div>

                <div className="text-left">
                  <p className="text-2xl font-extrabold leading-none text-[#35D5D0]">
                    {creator.approvedProductCount}
                  </p>
                  <p className="mt-1 text-xs text-[#A5C1C9]">
                    Published Products
                  </p>
                </div>
              </div>
            </motion.section>

            {/* Creator Products */}
            <section className="mt-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-10"
              >
                <h2 className="flex items-center gap-3 font-[family-name:var(--font-archivo-black)] text-2xl tracking-tight sm:text-3xl">
                  <span className="h-7 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                  Products by {creator.name}
                </h2>

                <p className="mt-3 text-sm text-[#A5C1C9]">
                  Discover this creator&apos;s published collection.
                </p>
              </motion.div>

              {creator.products.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-[#294D61] bg-[#072E33]/40 px-6 text-center backdrop-blur-md"
                >
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
                    <UserRound size={30} className="text-[#35D5D0]" />
                  </div>

                  <h3 className="text-2xl font-bold text-[#F4FBFC]">
                    No Products Yet
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-[#A5C1C9]">
                    This creator has not published any approved products
                    yet.
                  </p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {creator.products.map((product, index) => {
                    const hasDiscount =
                      product.discountPrice !== undefined &&
                      product.discountPrice < product.regularPrice;

                    const discountPercent = hasDiscount
                      ? Math.round(
                          ((product.regularPrice - product.discountPrice!) /
                            product.regularPrice) *
                            100
                        )
                      : 0;

                    return (
                      <motion.div
                        key={product._id}
                        initial={{ opacity: 0, y: 25 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.4,
                          delay: Math.min(index, 8) * 0.06,
                        }}
                        whileHover={{ y: -8 }}
                        className="group relative overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.35)]"
                      >
                        {/* Top shine line on hover */}
                        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                        {/* Product Image */}
                        <Link
                          href={`/products/${product._id}`}
                          className="relative block aspect-[4/3] overflow-hidden bg-[#0C7075]/20"
                        >
                          {product.thumbnailImage ? (
                            <Image
                              src={product.thumbnailImage}
                              alt={product.name}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              className="object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package
                                size={42}
                                className="text-[#35D5D0]/60"
                              />
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-[#072E33] via-[#072E33]/10 to-transparent" />

                          {product.fileType && (
                            <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
                              {product.fileType}
                            </span>
                          )}

                          {hasDiscount && (
                            <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-2.5 py-1 text-[10px] font-extrabold text-[#05161A] shadow-lg shadow-[#35D5D0]/30">
                              -{discountPercent}%
                            </span>
                          )}
                        </Link>

                        {/* Product Information */}
                        <div className="p-5">
                          <h3 className="line-clamp-1 text-lg font-bold text-[#F4FBFC] transition-colors duration-300 group-hover:text-[#35D5D0]">
                            {product.name}
                          </h3>

                          {product.shortDescription && (
                            <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#A5C1C9]">
                              {product.shortDescription}
                            </p>
                          )}

                          <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#294D61]/60 pt-4">
                            <div className="flex flex-col">
                              {hasDiscount ? (
                                <>
                                  <span className="text-xs text-[#78979D] line-through">
                                    {formatPrice(product.regularPrice)}
                                  </span>
                                  <span className="text-xl font-extrabold text-[#35D5D0]">
                                    {formatPrice(product.discountPrice!)}
                                  </span>
                                </>
                              ) : (
                                <span className="text-xl font-extrabold text-[#35D5D0]">
                                  {formatPrice(product.regularPrice)}
                                </span>
                              )}
                            </div>

                            <Link
                              href={`/products/${product._id}`}
                              className="group/btn inline-flex items-center gap-1.5 rounded-xl border border-[#0F969C] bg-[#0F969C]/10 px-3.5 py-2.5 text-xs font-semibold text-[#35D5D0] transition-all duration-300 hover:border-transparent hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/25 active:scale-95"
                            >
                              View Product
                              <ArrowUpRight
                                size={15}
                                className="transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                              />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Bottom Border (same as hero) */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
    </main>
  );
}