"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Layers3,
  Package,
  Sparkles,
} from "lucide-react";

interface ICategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function CategorySkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/70 to-[#072E33]/70 shadow-lg shadow-black/20 sm:rounded-3xl">
      <div className="aspect-[16/10] animate-pulse bg-gradient-to-br from-[#0C7075]/25 to-[#0C7075]/10" />

      <div className="space-y-3 p-4 sm:p-5">
        <div className="h-5 w-2/3 animate-pulse rounded-full bg-[#294D61]/50" />
        <div className="h-4 w-full animate-pulse rounded-full bg-[#294D61]/30" />
        <div className="h-4 w-1/2 animate-pulse rounded-full bg-[#294D61]/30" />
        <div className="mt-2 h-px w-full bg-white/5" />
        <div className="h-4 w-1/3 animate-pulse rounded-full bg-[#35D5D0]/10" />
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch active categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/categories/active`);

        if (!response.ok) {
          throw new Error("Failed to load categories.");
        }

        const data = await response.json();

        setCategories(data.data || []);
      } catch (err) {
        console.error("Category fetch error:", err);
        setError("Unable to load categories. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Navigate to products filtered by category
  const handleCategoryClick = (categoryId: string) => {
    router.push(`/products?category=${encodeURIComponent(categoryId)}`);
  };

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] px-4 py-10 text-[#F4FBFC] sm:px-6 sm:py-14 md:px-10 lg:px-16 lg:py-20">
      {/* Background */}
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

      <div className="relative mx-auto max-w-7xl">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center sm:mb-16"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-1.5 pl-3 pr-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#35D5D0] shadow-lg shadow-[#35D5D0]/5 backdrop-blur-md sm:mb-6 sm:gap-2.5 sm:py-2 sm:text-xs">
            <Sparkles size={14} />
            Explore Collections
          </div>

          <h1 className="font-[family-name:var(--font-archivo-black)] text-3xl leading-[1.15] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl">
            Explore Our{" "}
            <span className="hero-shimmer-text bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
              Categories.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl px-2 text-sm leading-7 text-[#A5C1C9] sm:mt-6 sm:max-w-2xl sm:px-0 md:text-base md:leading-8 lg:text-lg">
            Discover digital resources, creative assets and useful tools.
            Find the perfect collection to bring your next idea to life.
          </p>

          {/* Category Stats */}
          <div className="mt-8 flex justify-center sm:mt-10">
            <div className="flex w-full max-w-xs items-center justify-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0A3A40]/80 to-[#072E33]/60 px-6 py-4 shadow-xl shadow-black/20 ring-1 ring-[#35D5D0]/10 backdrop-blur-xl sm:w-auto sm:max-w-none sm:px-8 sm:py-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#35D5D0]/25 bg-[#35D5D0]/10 shadow-inner shadow-[#35D5D0]/10 sm:h-12 sm:w-12">
                <Layers3 size={22} className="text-[#35D5D0]" />
              </div>

              <div className="text-left">
                <p className="bg-gradient-to-r from-[#35D5D0] to-[#6DE8E3] bg-clip-text text-2xl font-extrabold text-transparent sm:text-3xl">
                  {loading ? "..." : categories.length}
                </p>
                <p className="text-xs font-medium text-[#A5C1C9]">
                  Active Categories
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Categories Heading */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#35D5D0] sm:text-sm">
                Browse Collections
              </span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
              All Categories
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#A5C1C9]">
              Choose a category and explore its products.
            </p>
          </div>

          {!loading && !error && (
            <span className="w-fit rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 px-4 py-2 text-sm font-semibold text-[#35D5D0] shadow-lg shadow-[#35D5D0]/5 backdrop-blur">
              {categories.length} Categories
            </span>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <CategorySkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-500/5 p-6 text-center text-red-300 shadow-xl shadow-red-950/20 backdrop-blur-md sm:rounded-3xl sm:p-10">
            <p className="text-sm sm:text-base">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 px-6 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:bg-red-500/20 active:scale-[0.98]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Categories Grid */}
        {!loading && !error && categories.length > 0 && (
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7 xl:grid-cols-4">
            {categories.map((category, index) => (
              <motion.button
                key={category._id}
                type="button"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(index, 8) * 0.06,
                }}
                whileHover={{ y: -8 }}
                onClick={() => handleCategoryClick(category._id)}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40]/80 to-[#072E33]/70 text-left shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.30)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35D5D0]/60 sm:rounded-3xl"
              >
                {/* Top Shine */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                {/* Category Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0C7075]/20">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0C7075]/30 to-[#072E33]">
                      <Package
                        size={45}
                        className="text-[#35D5D0]/50 transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#072E33] via-[#072E33]/20 to-transparent" />

                  {/* Index Badge */}
                  <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] font-bold tracking-wider text-white backdrop-blur-md">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* Arrow (always visible on touch screens, on hover for larger screens) */}
                  <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#35D5D0]/40 bg-[#05161A]/80 text-[#35D5D0] shadow-lg backdrop-blur-md transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                    <ArrowUpRight size={18} />
                  </span>
                </div>

                {/* Category Info */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="line-clamp-1 text-base font-bold tracking-tight transition-colors duration-300 group-hover:text-[#35D5D0] sm:text-lg">
                    {category.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#A5C1C9]">
                    {category.description ||
                      "Explore digital products and creative resources in this category."}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 sm:mt-5">
                    <span className="flex items-center gap-2 text-sm font-semibold text-[#35D5D0]">
                      Explore Products
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </span>

                    <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#78979D] ring-1 ring-white/5">
                      Explore
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && categories.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#35D5D0]/30 bg-gradient-to-b from-[#072E33]/60 to-[#072E33]/20 px-5 py-10 text-center backdrop-blur-md sm:min-h-80 sm:rounded-3xl"
          >
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/25 bg-[#35D5D0]/10 shadow-lg shadow-[#35D5D0]/10">
              <Layers3 size={30} className="text-[#35D5D0]" />
            </div>

            <h3 className="text-xl font-bold sm:text-2xl">
              No Categories Available
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[#A5C1C9]">
              There are no active categories right now. Please check back later.
            </p>
          </motion.div>
        )}
      </div>

      {/* Bottom Border */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
    </main>
  );
}