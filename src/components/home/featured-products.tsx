
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowRight, Package, Loader2 } from "lucide-react";

interface IProduct {
  _id: string;
  name: string;
  shortDescription: string;
  thumbnailImage: string;
  regularPrice: number;
  discountPrice?: number;
  fileType: string;
  category?: {
    _id: string;
    name: string;
    slug: string;
  };
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products/public`);

        if (!response.ok) {
          throw new Error("Failed to load featured products.");
        }

        const result = await response.json();

        setProducts((result.data || []).slice(0, 4));
      } catch (err) {
        console.error(err);
        setError("Unable to load featured products.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#05161A] px-5 py-20 text-[#F4FBFC] md:px-10 lg:px-16">
      {/* Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-[#0F969C]/10 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
        >
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#35D5D0]">
              Handpicked For You
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
              Featured{" "}
              <span className="bg-gradient-to-r from-[#35D5D0] to-[#0F969C] bg-clip-text text-transparent">
                Products.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#A8C3C8] md:text-base">
              Discover quality digital products and creative resources
              selected from our marketplace.
            </p>
          </div>

          <Link
            href="/products"
            className="group inline-flex w-fit items-center gap-2 text-sm font-bold text-[#35D5D0] transition-colors hover:text-[#6DE8E3]"
          >
            Explore All Products
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="flex min-h-72 items-center justify-center">
            <Loader2
              size={38}
              className="animate-spin text-[#35D5D0]"
            />
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-300">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#294D61] bg-[#072E33]/40 px-5 text-center">
            <Package size={42} className="mb-4 text-[#35D5D0]" />

            <h3 className="text-xl font-bold">
              No Featured Products Yet
            </h3>

            <p className="mt-2 text-sm text-[#A8C3C8]">
              New digital products will appear here soon.
            </p>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <motion.article
                key={product._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                whileHover={{ y: -8 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] shadow-lg shadow-black/20 transition-colors duration-300 hover:border-[#35D5D0]/50 hover:shadow-xl hover:shadow-[#35D5D0]/10"
              >
                {/* Product Image */}
                <Link
                  href={`/products/${product._id}`}
                  className="relative block aspect-[4/3] overflow-hidden bg-[#0C7075]/20"
                >
                  <Image
                    src={product.thumbnailImage}
                    alt={product.name}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#072E33]/70 via-transparent to-transparent" />

                  {product.fileType && (
                    <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
                      {product.fileType}
                    </span>
                  )}
                </Link>

                {/* Product Information */}
                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-3 w-fit rounded-full bg-[#35D5D0]/10 px-3 py-1 text-xs font-semibold text-[#35D5D0]">
                    {product.category?.name || "Uncategorized"}
                  </p>

                  <Link href={`/products/${product._id}`}>
                    <h3 className="line-clamp-1 text-lg font-bold transition-colors hover:text-[#35D5D0]">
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

                  {/* Details Link */}
                  <Link
                    href={`/products/${product._id}`}
                    className="mt-5 block rounded-xl border border-[#0F969C] bg-[#0F969C]/10 py-3 text-center text-sm font-semibold text-[#35D5D0] transition-all duration-300 hover:bg-gradient-to-r hover:from-[#0F969C] hover:to-[#35D5D0] hover:text-[#05161A] hover:shadow-lg hover:shadow-[#35D5D0]/20"
                  >
                    View Details
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
