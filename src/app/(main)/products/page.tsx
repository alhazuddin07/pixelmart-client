"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  Search,
  Package,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

interface ICategory {
  _id: string;
  name: string;
  slug: string;
}

interface IProduct {
  _id: string;
  name: string;
  shortDescription: string;
  fullDescription?: string;
  tags?: string[];
  thumbnailImage: string;
  regularPrice: number;
  discountPrice?: number;
  fileType: string;
  category: ICategory;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/50">
      <div className="aspect-[4/3] animate-pulse bg-[#0C7075]/15" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-20 animate-pulse rounded-full bg-[#294D61]/50" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#294D61]/50" />
        <div className="h-4 w-full animate-pulse rounded bg-[#294D61]/30" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
        <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-[#294D61]/40" />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<IProduct[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [search, setSearch] = useState(
    () => searchParams.get("search") || ""
  );

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products and categories
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const [productsRes, categoriesRes] = await Promise.all([
          fetch(`${API_URL}/products/public`),
          fetch(`${API_URL}/categories/active`),
        ]);

        if (!productsRes.ok || !categoriesRes.ok) {
          throw new Error("Failed to load products.");
        }

        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();

        setProducts(productsData.data || []);
        setCategories(categoriesData.data || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Handle search input and update URL
  const handleSearch = (value: string) => {
    setSearch(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value.trim()) {
      params.set("search", value.trim());
    } else {
      params.delete("search");
    }

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false }
    );
  };

  // Filter products
  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(keyword) ||
        product.shortDescription.toLowerCase().includes(keyword) ||
        product.tags?.some((tag) =>
          tag.toLowerCase().includes(keyword)
        );

      const matchesCategory =
        selectedCategory === "all" ||
        product.category?._id === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] px-5 py-14 text-[#F4FBFC] md:px-10 lg:px-16 lg:py-20">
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
        {/* Page Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center md:text-left"
        >
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-2 pl-3 pr-4 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="hero-ping absolute inline-flex h-full w-full rounded-full bg-[#35D5D0]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#35D5D0]" />
            </span>
            Explore Digital Products
          </div>

          <h1 className="font-[family-name:var(--font-archivo-black)] text-4xl leading-[1.15] tracking-tight md:text-6xl">
            Discover Amazing{" "}
            <span className="hero-shimmer-text bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-transparent">
              Products.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#A5C1C9] md:mx-0 md:text-base md:leading-8">
            Explore quality digital products, creative assets and useful
            resources from talented creators.
          </p>
        </motion.div>

        {/* Search and Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mb-12 flex flex-col gap-3 rounded-2xl border border-[#294D61] bg-[#072E33]/70 p-2 shadow-[0_15px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-300 focus-within:border-[#35D5D0]/60 focus-within:shadow-[0_0_0_4px_rgba(53,213,208,0.12),0_15px_50px_rgba(0,0,0,0.3)] md:flex-row md:items-center"
        >
          <div className="group/search relative flex-1">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0] transition-colors group-focus-within/search:text-[#35D5D0]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-12 w-full rounded-xl bg-transparent pl-12 pr-4 text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0]"
            />
          </div>

          <div className="hidden h-8 w-px bg-[#294D61] md:block" />

          <div className="relative md:w-64">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-transparent bg-[#05161A]/60 pl-4 pr-11 text-sm text-[#F4FBFC] outline-none transition-all duration-300 hover:border-[#35D5D0]/40 focus:border-[#35D5D0]/60"
            >
              <option value="all" className="bg-[#072E33]">
                All Categories
              </option>

              {categories.map((category) => (
                <option
                  key={category._id}
                  value={category._id}
                  className="bg-[#072E33]"
                >
                  {category.name}
                </option>
              ))}
            </select>

            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#35D5D0]"
            />
          </div>
        </motion.div>

        {/* Product Count */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="flex items-center gap-3 text-xl font-bold">
            <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
            All Products
            <span className="rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-0.5 text-sm font-semibold text-[#35D5D0]">
              {filteredProducts.length}
            </span>
          </h2>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-300 shadow-lg shadow-red-950/20 backdrop-blur-md">
            {error}
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, index) => {
              const hasDiscount =
                product.discountPrice !== undefined &&
                product.discountPrice < product.regularPrice;

              return (
                <motion.article
                  key={product._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: Math.min(index, 8) * 0.06,
                  }}
                  whileHover={{ y: -8 }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 shadow-lg shadow-black/20 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#35D5D0]/50 hover:shadow-[0_20px_60px_-15px_rgba(53,213,208,0.35)]"
                >
                  {/* Top shine line on hover */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/0 to-transparent transition-all duration-500 group-hover:via-[#35D5D0]/80" />

                  {/* Thumbnail */}
                  <Link
                    href={`/products/${product._id}`}
                    className="relative block aspect-[4/3] overflow-hidden bg-[#0C7075]/20"
                  >
                    {product.thumbnailImage ? (
                      <Image
                        src={product.thumbnailImage}
                        alt={product.name}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Package size={40} className="text-[#35D5D0]/60" />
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
                        -
                        {Math.round(
                          ((product.regularPrice - product.discountPrice!) /
                            product.regularPrice) *
                            100
                        )}
                        %
                      </span>
                    )}

                    {/* Hover arrow */}
                    <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-[#35D5D0]/40 bg-[#05161A]/80 text-[#35D5D0] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowUpRight size={18} />
                    </span>
                  </Link>

                  {/* Product Info */}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="mb-3 inline-block w-fit rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0]">
                      {product.category?.name || "Uncategorized"}
                    </p>

                    <Link href={`/products/${product._id}`}>
                      <h3 className="line-clamp-1 text-lg font-bold tracking-tight transition-colors duration-300 hover:text-[#35D5D0]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#A5C1C9]">
                      {product.shortDescription}
                    </p>

                    {/* Price */}
                    <div className="mt-5 flex items-baseline gap-2.5 border-t border-[#294D61]/60 pt-4">
                      <span className="text-2xl font-extrabold text-[#35D5D0]">
                        ${product.discountPrice ?? product.regularPrice}
                      </span>

                      {hasDiscount && (
                        <span className="text-sm text-[#78979D] line-through">
                          ${product.regularPrice}
                        </span>
                      )}
                    </div>

                    {/* Details Button */}
                    <Link
                      href={`/products/${product._id}`}
                      className="group/btn mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#0F969C] bg-[#0F969C]/10 py-3 text-sm font-semibold text-[#35D5D0] transition-all duration-300 hover:border-transparent hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/25 active:scale-[0.98]"
                    >
                      View Details
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover/btn:translate-x-1"
                      />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-[#294D61] bg-[#072E33]/40 px-5 text-center backdrop-blur-md"
          >
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
              <Package size={30} className="text-[#35D5D0]" />
            </div>

            <h3 className="text-2xl font-bold">No Products Found</h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[#A5C1C9]">
              Try searching with another keyword or selecting another category.
            </p>
          </motion.div>
        )}
      </div>

      {/* Bottom Border (same as hero) */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
    </main>
  );
}