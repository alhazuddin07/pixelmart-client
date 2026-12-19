"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Download,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingCart,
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
  fullDescription: string;
  thumbnailImage: string;
  previewImages: string[];
  regularPrice: number;
  discountPrice?: number;
  tags: string[];
  fileType: string;
  fileSize: number;
  category: ICategory;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/products/public/${params.id}`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Product not found.");
        }

        setProduct(result.data);
        setSelectedImage(result.data.thumbnailImage);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load product."
        );
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  const handleBuyNow = async () => {
    if (!product) return;

    try {
      setBuying(true);
      setError("");

      const response = await fetch(`${API_URL}/payments/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          items: [
            {
              productId: product._id,
              quantity: 1,
            },
          ],
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Checkout could not be started.");
      }

      const checkoutUrl =
        result.checkoutUrl || result.data?.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.assign(checkoutUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05161A]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-96 w-96 rounded-full bg-[#0F969C]/20 blur-[120px]"
        />
        <div className="relative rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
          <Loader2 size={36} className="animate-spin text-[#35D5D0]" />
        </div>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05161A] px-5 text-center text-[#F4FBFC]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-96 w-96 rounded-full bg-[#0F969C]/15 blur-[120px]"
        />
        <div className="relative mb-5 rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
          <Package size={48} className="text-[#35D5D0]" />
        </div>
        <h1 className="relative text-3xl font-extrabold tracking-tight">
          Product Not Found
        </h1>
        <p className="relative mt-3 max-w-md text-[#A8C3C8]">{error}</p>
        <Link
          href="/products"
          className="relative mt-8 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-7 py-3 font-semibold text-[#05161A] shadow-lg shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#35D5D0]/30 active:scale-[0.98]"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  if (!product) return null;

  const images = [
    product.thumbnailImage,
    ...(product.previewImages || []),
  ];

  const finalPrice = product.discountPrice ?? product.regularPrice;

  const hasDiscount =
    product.discountPrice !== undefined &&
    product.discountPrice < product.regularPrice;

  const fileSizeMB = (product.fileSize / (1024 * 1024)).toFixed(2);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05161A] px-5 py-12 text-[#F4FBFC] md:px-10 lg:px-16">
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
        {/* Back Navigation */}
        <Link
          href="/products"
          className="group mb-9 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-[#A8C3C8] backdrop-blur transition-all duration-300 hover:border-[#35D5D0]/40 hover:text-[#35D5D0]"
        >
          <ArrowLeft
            size={17}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />
          Back to Products
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Product Images */}
          <section className="lg:sticky lg:top-8 lg:self-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] shadow-2xl shadow-black/30 ring-1 ring-[#35D5D0]/10">
              <Image
                src={selectedImage || product.thumbnailImage}
                alt={product.name}
                fill
                priority
                unoptimized
                className="object-contain p-2 transition duration-500"
              />
            </div>

            {images.length > 1 && (
              <div className="mt-5 grid grid-cols-4 gap-3">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#072E33] transition-all duration-300 hover:-translate-y-1 ${
                      selectedImage === image
                        ? "border-[#35D5D0] shadow-lg shadow-[#35D5D0]/20 ring-2 ring-[#35D5D0]/20"
                        : "border-[#294D61]/70 opacity-70 hover:border-[#0F969C] hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} preview ${index + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Product Information */}
          <section>
            <p className="mb-4 inline-block rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0] backdrop-blur">
              {product.category?.name || "Digital Product"}
            </p>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-5 leading-8 text-[#A8C3C8]">
              {product.shortDescription}
            </p>

            {/* Price */}
            <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
              <span className="bg-gradient-to-r from-[#35D5D0] to-[#6DE8E3] bg-clip-text text-4xl font-extrabold text-transparent">
                ${finalPrice.toFixed(2)}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-lg text-[#78979D] line-through">
                    ${product.regularPrice.toFixed(2)}
                  </span>

                  <span className="rounded-full bg-gradient-to-r from-[#35D5D0] to-[#0F969C] px-3.5 py-1 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/20">
                    {Math.round(
                      ((product.regularPrice - finalPrice) /
                        product.regularPrice) *
                        100
                    )}
                    % OFF
                  </span>
                </>
              )}
            </div>

            {/* File Information */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-lg shadow-black/20">
              <h2 className="mb-5 flex items-center gap-3 text-lg font-bold">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
                Product Information
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <span className="text-[#A8C3C8]">File Format</span>
                  <span className="rounded-md bg-[#35D5D0]/10 px-3 py-1 font-semibold text-[#35D5D0]">
                    {product.fileType}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <span className="text-[#A8C3C8]">File Size</span>
                  <span className="font-semibold">{fileSizeMB} MB</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#A8C3C8]">Product Type</span>
                  <span className="font-semibold">Digital Download</span>
                </div>
              </div>
            </div>

            {/* Purchase Benefits */}
            <div className="mt-6 grid gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-[#A8C3C8] transition-colors duration-300 hover:border-[#35D5D0]/30">
                <span className="rounded-lg bg-[#35D5D0]/10 p-2">
                  <ShieldCheck size={18} className="text-[#35D5D0]" />
                </span>
                Secure payment with Stripe
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-[#A8C3C8] transition-colors duration-300 hover:border-[#35D5D0]/30">
                <span className="rounded-lg bg-[#35D5D0]/10 p-2">
                  <Download size={18} className="text-[#35D5D0]" />
                </span>
                Digital download after successful purchase
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-[#A8C3C8] transition-colors duration-300 hover:border-[#35D5D0]/30">
                <span className="rounded-lg bg-[#35D5D0]/10 p-2">
                  <Check size={18} className="text-[#35D5D0]" />
                </span>
                One-time purchase
              </div>
            </div>

            {/* Checkout Error */}
            {error && (
              <p className="mt-5 rounded-xl border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-500/5 p-4 text-sm text-red-300">
                {error}
              </p>
            )}

            {/* Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={buying}
              className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-4 text-lg font-bold text-[#05161A] shadow-xl shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#35D5D0]/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {buying ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Redirecting to Checkout...
                </>
              ) : (
                <>
                  <ShoppingCart size={20} />
                  Buy Now - ${finalPrice.toFixed(2)}
                </>
              )}
            </button>
          </section>
        </div>

        {/* Full Description */}
        <section className="mt-20 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur md:p-10">
          <h2 className="flex items-center gap-3 text-2xl font-bold">
            <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
            Product Description
          </h2>

          <p className="mt-6 max-w-4xl whitespace-pre-line leading-8 text-[#A8C3C8]">
            {product.fullDescription}
          </p>
        </section>

        {/* Tags */}
        {product.tags?.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-5 flex items-center gap-3 text-lg font-bold">
              <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
              Tags
            </h2>

            <div className="flex flex-wrap gap-3">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#294D61]/70 bg-[#072E33]/80 px-4 py-2 text-sm text-[#A8C3C8] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#35D5D0]/50 hover:bg-[#35D5D0]/10 hover:text-[#35D5D0]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}