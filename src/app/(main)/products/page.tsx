
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Package, Loader2 } from "lucide-react";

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
    <main className="relative min-h-screen overflow-hidden bg-[#05161A] px-5 py-14 text-[#F4FBFC] md:px-10 lg:px-16">
      {/* Decorative background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-[#0F969C]/20 blur-[120px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/3 h-[26rem] w-[26rem] rounded-full bg-[#35D5D0]/10 blur-[130px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(53,213,208,0.07)_1px,transparent_0)] [background-size:28px_28px]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-12 text-center md:text-left">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#35D5D0] backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#35D5D0]" />
            Explore Digital Products
          </p>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
            Discover Amazing{" "}
            <span className="bg-gradient-to-r from-[#35D5D0] via-[#6DE8E3] to-[#0F969C] bg-clip-text text-transparent">
              Products.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#A8C3C8] md:mx-0 md:text-base md:leading-8">
            Explore quality digital products, creative assets and useful
            resources from talented creators.
          </p>
        </div>

        {/* Search and Category Filter */}
        <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-white/5 bg-white/[0.03] p-3 shadow-xl shadow-black/20 backdrop-blur-md md:flex-row">
          <div className="relative flex-1">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-xl border border-[#294D61]/70 bg-[#072E33]/80 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition-all duration-300 placeholder:text-[#78979D] hover:border-[#35D5D0]/40 focus:border-[#35D5D0] focus:ring-4 focus:ring-[#35D5D0]/15"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="cursor-pointer rounded-xl border border-[#294D61]/70 bg-[#072E33]/80 px-4 py-3.5 text-sm text-[#F4FBFC] outline-none transition-all duration-300 hover:border-[#35D5D0]/40 focus:border-[#35D5D0] focus:ring-4 focus:ring-[#35D5D0]/15 md:w-64"
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Product Count */}
        <div className="mb-7 flex items-center justify-between">
          <h2 className="flex items-center gap-3 text-xl font-bold">
            <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
            All Products
            <span className="rounded-full bg-[#35D5D0]/10 px-3 py-0.5 text-sm font-semibold text-[#35D5D0]">
              {filteredProducts.length}
            </span>
          </h2>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4">
            <div className="rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
              <Loader2 className="animate-spin text-[#35D5D0]" size={36} />
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-500/5 p-8 text-center text-red-300 shadow-lg shadow-red-950/20">
            {error}
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product._id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] shadow-lg shadow-black/20 transition-all duration-500 hover:-translate-y-2 hover:border-[#35D5D0]/50 hover:shadow-2xl hover:shadow-[#35D5D0]/10"
              >
                {/* Thumbnail */}
                <Link
                  href={`/products/${product._id}`}
                  className="relative block aspect-[4/3] overflow-hidden bg-[#0C7075]/20"
                >
                  <Image
                    src={product.thumbnailImage}
                    alt={product.name}
                    fill
                    unoptimized
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#072E33] via-transparent to-transparent opacity-80" />

                  {product.fileType && (
                    <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
                      {product.fileType}
                    </span>
                  )}

                  {product.discountPrice !== undefined &&
                    product.discountPrice < product.regularPrice && (
                      <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#35D5D0] to-[#0F969C] px-3 py-1 text-[11px] font-bold text-[#05161A] shadow-lg">
                        -
                        {Math.round(
                          ((product.regularPrice - product.discountPrice) /
                            product.regularPrice) *
                          100
                        )}
                        %
                      </span>
                    )}
                </Link>

                {/* Product Info */}
                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-3 inline-block w-fit rounded-full bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0] ring-1 ring-[#35D5D0]/20">
                    {product.category?.name || "Uncategorized"}
                  </p>

                  <Link href={`/products/${product._id}`}>
                    <h3 className="line-clamp-1 text-lg font-bold tracking-tight transition-colors duration-300 hover:text-[#35D5D0]">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#A8C3C8]">
                    {product.shortDescription}
                  </p>

                  {/* Price */}
                  <div className="mt-5 flex items-baseline gap-3 border-t border-white/10 pt-4">
                    <span className="text-2xl font-extrabold text-[#35D5D0]">
                      ${product.discountPrice ?? product.regularPrice}
                    </span>

                    {product.discountPrice !== undefined &&
                      product.discountPrice < product.regularPrice && (
                        <span className="text-sm text-[#78979D] line-through">
                          ${product.regularPrice}
                        </span>
                      )}
                  </div>

                  {/* Details Button */}
                  <Link
                    href={`/products/${product._id}`}
                    className="mt-5 block rounded-xl border border-[#0F969C] bg-[#0F969C]/10 py-3 text-center text-sm font-semibold text-[#35D5D0] transition-all duration-300 hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/20 active:scale-[0.98]"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-[#35D5D0]/30 bg-gradient-to-b from-[#072E33]/60 to-[#072E33]/20 px-5 text-center backdrop-blur">
            <div className="mb-5 rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
              <Package size={42} className="text-[#35D5D0]" />
            </div>

            <h3 className="text-2xl font-bold">No Products Found</h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[#A8C3C8]">
              Try searching with another keyword or selecting another category.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}