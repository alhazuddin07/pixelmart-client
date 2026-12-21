
"use client";

import { useEffect, useState } from "react";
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
  effectivePrice: number;
  fileType: string;
  category: ICategory;
  averageRating: number | null;
  reviewCount: number;
  seller?: {
    _id: string;
    name: string;
    image?: string;
  };
}

interface IPagination {
  currentPage: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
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

  const search = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "all";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const queryString = searchParams.toString();

  const [pagination, setPagination] = useState<IPagination>({
    currentPage: 1,
    limit: 8,
    totalProducts: 0,
    totalPages: 1,
  });

  // Fetch products whenever URL query parameters change
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const productsUrl = queryString
          ? `${API_URL}/products/public?${queryString}`
          : `${API_URL}/products/public`;

        const productsRes = await fetch(productsUrl);

        if (!productsRes.ok) {
          throw new Error("Failed to load products.");
        }

        const productsData = await productsRes.json();

        setProducts(productsData.data?.products || []);

        setPagination(
          productsData.data?.pagination || {
            currentPage: 1,
            limit: 8,
            totalProducts: 0,
            totalPages: 1,
          }
        );
      } catch (err) {
        console.error(err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [queryString]);

  // Fetch categories only once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/categories/active`);

        if (!response.ok) {
          throw new Error("Failed to load categories.");
        }

        const data = await response.json();
        setCategories(data.data || []);
      } catch (err) {
        console.error("Category fetch error:", err);
      }
    };

    fetchCategories();
  }, []);

  // Handle search input and update URL
  const handleSearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value.trim()) {
      params.set("search", value.trim());
    } else {
      params.delete("search");
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false }
    );
  };

  // Handle category filter and update URL
  const handleCategoryChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("category");
    } else {
      params.set("category", value);
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false }
    );
  };

  // Handle minimum and maximum price filters
  const handlePriceChange = (
    key: "minPrice" | "maxPrice",
    value: string
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value.trim() && Number(value) >= 0) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false }
    );
  };

  // Handle rating filter and update URL
  const handleRatingChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("rating");
    } else {
      params.set("rating", value);
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false }
    );
  };

  // Handle file type filter and update URL
  const handleFileTypeChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("fileType");
    } else {
      params.set("fileType", value);
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false }
    );
  };

  // Handle pagination and update URL
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());

    params.set("page", String(page));

    const queryString = params.toString();

    router.replace(`/products?${queryString}`, {
      scroll: false,
    });
  };

  // Handle product sorting
  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "newest") {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }

    params.delete("page");

    const queryString = params.toString();

    router.replace(
      queryString ? `/products?${queryString}` : "/products",
      { scroll: false }
    );
  };

  // Products are already filtered by the backend
  const filteredProducts = products;

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] px-5 py-14 text-[#F4FBFC] md:px-10 lg:px-16 lg:py-20">
      {/* Background */}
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

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mb-12 flex flex-col gap-3 rounded-2xl border border-[#294D61] bg-[#072E33]/70 p-2 shadow-[0_15px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-300 focus-within:border-[#35D5D0]/60 focus-within:shadow-[0_0_0_4px_rgba(53,213,208,0.12),0_15px_50px_rgba(0,0,0,0.3)] md:flex-row md:flex-wrap md:items-center"
        >
          {/* Search */}
          <div className="group/search relative min-w-0 flex-1">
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

          {/* Category Filter */}
          <div className="relative md:w-52">
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-[#294D61] bg-[#05161A]/60 pl-4 pr-11 text-sm text-[#F4FBFC] outline-none transition-all duration-300 hover:border-[#35D5D0]/40 focus:border-[#35D5D0]/60"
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

          {/* Minimum Price */}
          <input
            type="number"
            min="0"
            placeholder="Min Price ($)"
            aria-label="Minimum price"
            value={searchParams.get("minPrice") || ""}
            onChange={(e) =>
              handlePriceChange("minPrice", e.target.value)
            }
            className="h-12 w-full rounded-xl border border-[#294D61] bg-[#05161A]/60 px-4 text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0] transition-colors hover:border-[#35D5D0]/40 focus:border-[#35D5D0]/60 md:w-36"
          />

          {/* Maximum Price */}
          <input
            type="number"
            min="0"
            placeholder="Max Price ($)"
            aria-label="Maximum price"
            value={searchParams.get("maxPrice") || ""}
            onChange={(e) =>
              handlePriceChange("maxPrice", e.target.value)
            }
            className="h-12 w-full rounded-xl border border-[#294D61] bg-[#05161A]/60 px-4 text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0] transition-colors hover:border-[#35D5D0]/40 focus:border-[#35D5D0]/60 md:w-36"
          />

          {/* Rating Filter */}
          <div className="relative md:w-40">
            <select
              value={searchParams.get("rating") || "all"}
              onChange={(e) => handleRatingChange(e.target.value)}
              aria-label="Filter by rating"
              className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-[#294D61] bg-[#05161A]/60 pl-4 pr-10 text-sm text-[#F4FBFC] outline-none transition-all duration-300 hover:border-[#35D5D0]/40 focus:border-[#35D5D0]/60"
            >
              <option value="all" className="bg-[#072E33]">
                All Ratings
              </option>
              <option value="4" className="bg-[#072E33]">
                4+ Stars
              </option>
              <option value="3" className="bg-[#072E33]">
                3+ Stars
              </option>
              <option value="2" className="bg-[#072E33]">
                2+ Stars
              </option>
              <option value="1" className="bg-[#072E33]">
                1+ Stars
              </option>
            </select>

            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#35D5D0]"
            />
          </div>

          {/* File Type Filter */}
          <div className="relative md:w-40">
            <select
              value={searchParams.get("fileType") || "all"}
              onChange={(e) => handleFileTypeChange(e.target.value)}
              aria-label="Filter by file type"
              className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-[#294D61] bg-[#05161A]/60 pl-4 pr-10 text-sm text-[#F4FBFC] outline-none transition-all duration-300 hover:border-[#35D5D0]/40 focus:border-[#35D5D0]/60"
            >
              <option value="all" className="bg-[#072E33]">
                All File Types
              </option>
              <option value="PNG" className="bg-[#072E33]">
                PNG
              </option>
              <option value="JPG" className="bg-[#072E33]">
                JPG
              </option>
              <option value="PDF" className="bg-[#072E33]">
                PDF
              </option>
              <option value="SVG" className="bg-[#072E33]">
                SVG
              </option>
              <option value="PSD" className="bg-[#072E33]">
                PSD
              </option>
              <option value="ZIP" className="bg-[#072E33]">
                ZIP
              </option>
            </select>

            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#35D5D0]"
            />
          </div>

        </motion.div>

        {/* Product Count and Sorting */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-3 text-xl font-bold">
            <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
            All Products
            <span className="rounded-full border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-0.5 text-sm font-semibold text-[#35D5D0]">
              {filteredProducts.length}
            </span>
          </h2>

          <div className="flex items-center gap-3">
            <label
              htmlFor="product-sort"
              className="whitespace-nowrap text-sm text-[#A5C1C9]"
            >
              Sort by:
            </label>

            <select
              id="product-sort"
              value={searchParams.get("sort") || "newest"}
              onChange={(e) => handleSortChange(e.target.value)}
              className="h-11 min-w-48 cursor-pointer rounded-xl border border-[#294D61] bg-[#072E33] px-4 text-sm text-[#F4FBFC] outline-none transition-colors hover:border-[#35D5D0]/50 focus:border-[#35D5D0]"
            >
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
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
                  {/* Top shine line */}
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

                    {/* Seller and Rating */}
                    <div className="mt-4 flex flex-col gap-2 text-sm">
                      <p className="text-[#A5C1C9]">
                        Seller:{" "}
                        <span className="font-semibold text-[#F4FBFC]">
                          {product.seller?.name || "Unknown Seller"}
                        </span>
                      </p>

                      <div className="flex items-center gap-2">
                        <span className="text-[#35D5D0]">★</span>

                        <span className="font-semibold text-[#F4FBFC]">
                          {product.averageRating !== null
                            ? product.averageRating.toFixed(1)
                            : "No ratings"}
                        </span>

                        <span className="text-xs text-[#78979D]">
                          ({product.reviewCount} reviews)
                        </span>
                      </div>
                    </div>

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

        {/* Pagination */}
        {!loading && !error && pagination.totalPages > 1 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
            {/* Previous Button */}
            <button
              type="button"
              disabled={pagination.currentPage === 1}
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              className="rounded-xl border border-[#294D61] bg-[#072E33] px-4 py-2.5 text-sm font-semibold text-[#F4FBFC] transition-all hover:border-[#35D5D0] hover:text-[#35D5D0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {/* Page Numbers */}
            {Array.from(
              { length: pagination.totalPages },
              (_, index) => index + 1
            ).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => handlePageChange(page)}
                aria-current={
                  pagination.currentPage === page ? "page" : undefined
                }
                className={`flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-all ${pagination.currentPage === page
                    ? "border-[#35D5D0] bg-[#0F969C] text-[#05161A] shadow-lg shadow-[#35D5D0]/20"
                    : "border-[#294D61] bg-[#072E33] text-[#F4FBFC] hover:border-[#35D5D0] hover:text-[#35D5D0]"
                  }`}
              >
                {page}
              </button>
            ))}

            {/* Next Button */}
            <button
              type="button"
              disabled={pagination.currentPage === pagination.totalPages}
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              className="rounded-xl border border-[#294D61] bg-[#072E33] px-4 py-2.5 text-sm font-semibold text-[#F4FBFC] transition-all hover:border-[#35D5D0] hover:text-[#35D5D0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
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

      {/* Bottom Border */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
    </main>
  );
}
