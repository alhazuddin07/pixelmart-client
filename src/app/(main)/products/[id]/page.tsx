"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "@/components/ui/toast";
import {
  ArrowLeft,
  Check,
  Download,
  Heart,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface ICategory {
  _id: string;
  name: string;
  slug: string;
}

interface IReview {
  _id: string;
  productId: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  status: "published" | "removed";
  createdAt: string;
}

interface IOrder {
  paymentStatus: string;
  items: {
    productId: string;
  }[];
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

// Shared background (same as hero / featured / products page)
function PageBackground() {
  return (
    <>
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
    </>
  );
}

// Small section title with the teal bar
function SectionTitle({
  children,
  className = "text-2xl",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={`flex items-center gap-3 font-bold ${className}`}>
      <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
      {children}
    </h2>
  );
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();

  // Authentication
  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const userRole = (session?.user as { role?: string } | undefined)?.role;

  const isBuyer = userRole === "buyer";

  const [product, setProduct] = useState<IProduct | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  // Purchase status
  const [hasPurchased, setHasPurchased] = useState(false);
  const [purchaseStatusLoading, setPurchaseStatusLoading] = useState(true);

  // Wishlist states
  const [wishlistId, setWishlistId] = useState<string | null>(null);
  const [wishlistLoading, setWishlistLoading] = useState(true);
  const [wishlistSubmitting, setWishlistSubmitting] = useState(false);

  const isWishlisted = Boolean(wishlistId);

  // Review states
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [myReview, setMyReview] = useState<IReview | null>(null);

  const [canReview, setCanReview] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  // Fetch product details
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

  // Fetch reviews and check purchase status
  useEffect(() => {
    if (!params.id || sessionLoading) return;

    let isActive = true;

    const fetchReviewData = async () => {
      try {
        setReviewsLoading(true);
        setPurchaseStatusLoading(true);
        setReviewError("");

        // 1. Fetch public product reviews
        const reviewsResponse = await fetch(
          `${API_URL}/reviews/product/${params.id}`
        );

        const reviewsResult = await reviewsResponse.json();

        if (!reviewsResponse.ok || !reviewsResult.success) {
          throw new Error(
            reviewsResult.message || "Failed to load reviews."
          );
        }

        if (!isActive) return;

        setReviews(reviewsResult.data || []);

        // Reset buyer-specific data
        setMyReview(null);
        setCanReview(false);
        setHasPurchased(false);

        // 2. Only Buyer accounts can access buyer-specific APIs
        if (!isBuyer) {
          return;
        }

        // 3. Fetch buyer's own reviews
        const myReviewsResponse = await fetch(
          `${API_URL}/reviews/my-reviews`,
          {
            credentials: "include",
          }
        );

        if (myReviewsResponse.ok) {
          const myReviewsResult = await myReviewsResponse.json();

          if (myReviewsResult.success && isActive) {
            const ownReview = (myReviewsResult.data || []).find(
              (review: IReview) =>
                String(review.productId) === String(params.id)
            );

            if (ownReview) {
              setMyReview(ownReview);
              setReviewRating(ownReview.rating);
              setReviewComment(ownReview.comment);
            }
          }
        }

        // 4. Check whether the Buyer has already purchased this product
        const ordersResponse = await fetch(
          `${API_URL}/orders/my-orders`,
          {
            credentials: "include",
          }
        );

        if (ordersResponse.ok) {
          const ordersResult = await ordersResponse.json();

          if (
            ordersResult.success &&
            Array.isArray(ordersResult.data) &&
            isActive
          ) {
            const purchased = ordersResult.data.some(
              (order: IOrder) =>
                order.paymentStatus === "paid" &&
                order.items?.some(
                  (item) =>
                    String(item.productId) === String(params.id)
                )
            );

            setHasPurchased(purchased);
            setCanReview(purchased);
          }
        }
      } catch (error) {
        console.error("Review loading error:", error);

        if (isActive) {
          setReviewError(
            error instanceof Error
              ? error.message
              : "Unable to load reviews."
          );
        }
      } finally {
        if (isActive) {
          setReviewsLoading(false);
          setPurchaseStatusLoading(false);
        }
      }
    };

    fetchReviewData();

    return () => {
      isActive = false;
    };
  }, [params.id, isBuyer, sessionLoading]);

  // Purchase product
  const handleBuyNow = async () => {
    if (!product) return;

    if (sessionLoading) return;

    if (!isBuyer) {
      setError("Only Buyer accounts can purchase products.");
      return;
    }

    if (hasPurchased) {
      setError("You have already purchased this product.");
      return;
    }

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
        throw new Error(
          result.message || "Checkout could not be started."
        );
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

  // Download purchased product
  const handleDownload = async () => {
    if (!product || !hasPurchased) return;

    try {
      setDownloading(true);

      const response = await fetch(
        `${API_URL}/products/${product._id}/download`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to download product."
        );
      }

      const downloadUrl = result.data?.downloadUrl;

      if (!downloadUrl) {
        throw new Error("Download URL was not returned.");
      }

      // Start file download
      window.location.assign(downloadUrl);

      toast.add({
        title: "Download Started",
        description: `${product.name} is ready to download.`,
      });
    } catch (error) {
      toast.add({
        title: "Download Failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      });
    } finally {
      setDownloading(false);
    }
  };

  // Fetch buyer wishlist status
  useEffect(() => {
    if (!params.id || sessionLoading) return;

    let isActive = true;

    const fetchWishlistStatus = async () => {
      try {
        if (!isBuyer) return;

        const response = await fetch(`${API_URL}/wishlist`, {
          method: "GET",
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to check wishlist.");
        }

        if (isActive) {
          const existingItem = (result.data || []).find(
            (item: { productId: string }) =>
              String(item.productId) === String(params.id)
          );

          setWishlistId(existingItem?._id || null);
        }
      } catch (error) {
        console.error("Wishlist loading error:", error);
      } finally {
        if (isActive) {
          setWishlistLoading(false);
        }
      }
    };

    fetchWishlistStatus();

    return () => {
      isActive = false;
    };
  }, [params.id, isBuyer, sessionLoading]);

  // Add or remove product from wishlist
  const handleWishlistToggle = async () => {
    if (!product || !isBuyer) return;

    try {
      setWishlistSubmitting(true);

      const response = await fetch(
        isWishlisted
          ? `${API_URL}/wishlist/${wishlistId}`
          : `${API_URL}/wishlist`,
        {
          method: isWishlisted ? "DELETE" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          ...(isWishlisted
            ? {}
            : {
              body: JSON.stringify({
                productId: product._id,
              }),
            }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Wishlist operation failed."
        );
      }

      if (isWishlisted) {
        setWishlistId(null);

        toast.add({
          title: "Removed from Wishlist",
          description: "Product removed from your wishlist.",
        });
      } else {
        setWishlistId(result.data._id);

        toast.add({
          title: "Added to Wishlist",
          description: "Product saved to your wishlist.",
        });
      }
    } catch (error) {
      toast.add({
        title: "Wishlist Error",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      });
    } finally {
      setWishlistSubmitting(false);
    }
  };

  // Submit or update review
  const handleSubmitReview = async () => {
    if (!product) return;

    if (!canReview && !myReview) {
      setReviewError(
        "You must purchase this product before reviewing."
      );
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError("Please write a review comment.");
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError("");

      const isEditing = Boolean(myReview);

      const response = await fetch(
        isEditing
          ? `${API_URL}/reviews/${myReview!._id}`
          : `${API_URL}/reviews`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            ...(isEditing ? {} : { productId: product._id }),
            rating: reviewRating,
            comment: reviewComment.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Review submission failed."
        );
      }

      toast.add({
        title: isEditing ? "Review Updated" : "Review Submitted",
        description: isEditing
          ? "Your review has been updated successfully."
          : "Your review has been submitted successfully.",
      });

      // Refresh public reviews
      const reviewsResponse = await fetch(
        `${API_URL}/reviews/product/${product._id}`
      );

      const reviewsResult = await reviewsResponse.json();

      if (reviewsResponse.ok && reviewsResult.success) {
        setReviews(reviewsResult.data || []);
      }

      // Refresh buyer's own reviews
      const myReviewsResponse = await fetch(
        `${API_URL}/reviews/my-reviews`,
        { credentials: "include" }
      );

      const myReviewsResult = await myReviewsResponse.json();

      if (myReviewsResponse.ok && myReviewsResult.success) {
        const ownReview = (myReviewsResult.data || []).find(
          (review: IReview) =>
            String(review.productId) === String(product._id)
        );

        setMyReview(ownReview || null);
      }
    } catch (error) {
      setReviewError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Delete review
  const handleDeleteReview = async () => {
    if (!myReview) return;

    try {
      setReviewSubmitting(true);
      setReviewError("");

      const response = await fetch(
        `${API_URL}/reviews/${myReview._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to delete review."
        );
      }

      setMyReview(null);
      setReviewRating(5);
      setReviewComment("");

      toast.add({
        title: "Review Deleted",
        description: "Your review has been deleted successfully.",
      });

      // Refresh public reviews
      const reviewsResponse = await fetch(
        `${API_URL}/reviews/product/${product?._id}`
      );

      const reviewsResult = await reviewsResponse.json();

      if (reviewsResponse.ok && reviewsResult.success) {
        setReviews(reviewsResult.data || []);
      }
    } catch (error) {
      setReviewError(
        error instanceof Error
          ? error.message
          : "Unable to delete review."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] px-5 py-12 md:px-10 lg:px-16">
        <PageBackground />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-9 h-10 w-44 animate-pulse rounded-full bg-[#294D61]/40" />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <div className="aspect-[4/3] animate-pulse rounded-3xl border border-[#294D61]/60 bg-[#072E33]/50" />
              <div className="mt-5 grid grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square animate-pulse rounded-xl bg-[#294D61]/30"
                  />
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div className="h-7 w-32 animate-pulse rounded-full bg-[#294D61]/50" />
              <div className="h-12 w-3/4 animate-pulse rounded bg-[#294D61]/50" />
              <div className="h-4 w-full animate-pulse rounded bg-[#294D61]/30" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
              <div className="h-24 w-full animate-pulse rounded-2xl bg-[#294D61]/30" />
              <div className="h-40 w-full animate-pulse rounded-2xl bg-[#294D61]/30" />
              <div className="h-14 w-full animate-pulse rounded-2xl bg-[#294D61]/40" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Product not found
  if (error && !product) {
    return (
      <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05161A] px-5 text-center text-[#F4FBFC]">
        <PageBackground />

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative flex flex-col items-center"
        >
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10 shadow-[0_0_60px_-10px_rgba(53,213,208,0.4)]">
            <Package size={38} className="text-[#35D5D0]" />
          </div>

          <h1 className="font-[family-name:var(--font-archivo-black)] text-3xl tracking-tight md:text-4xl">
            Product Not Found
          </h1>

          <p className="mt-4 max-w-md text-[#A5C1C9]">{error}</p>

          <Link
            href="/products"
            className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-7 py-3 font-semibold text-[#05161A] shadow-lg shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#35D5D0]/30 active:scale-[0.98]"
          >
            <ArrowLeft
              size={18}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to Products
          </Link>
        </motion.div>
      </main>
    );
  }

  if (!product) return null;

  const images = [
    product.thumbnailImage,
    ...(product.previewImages || []),
  ];

  const finalPrice =
    product.discountPrice ?? product.regularPrice;

  const hasDiscount =
    product.discountPrice !== undefined &&
    product.discountPrice < product.regularPrice;

  const discountPercent = hasDiscount
    ? Math.round(
      ((product.regularPrice - finalPrice) / product.regularPrice) * 100
    )
    : 0;

  const fileSizeMB = (
    product.fileSize /
    (1024 * 1024)
  ).toFixed(2);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
        (total, review) => total + review.rating,
        0
      ) / reviews.length
      : 0;

  const purchaseButtonDisabled =
    buying ||
    sessionLoading ||
    purchaseStatusLoading ||
    !isBuyer ||
    hasPurchased;

  const benefits = [
    { icon: ShieldCheck, text: "Secure payment with Stripe" },
    { icon: Download, text: "Digital download after successful purchase" },
    { icon: Check, text: "One-time purchase" },
  ];

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05161A] px-5 py-12 text-[#F4FBFC] md:px-10 lg:px-16 lg:py-16">
      <PageBackground />

      <div className="relative mx-auto max-w-7xl">
        {/* Back Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            href="/products"
            className="group mb-9 inline-flex items-center gap-2 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 px-4 py-2 text-sm font-semibold text-[#35D5D0] backdrop-blur-md transition-all duration-300 hover:border-[#35D5D0]/60 hover:bg-[#35D5D0]/20 hover:shadow-[0_0_24px_-6px_#35D5D0]"
          >
            <ArrowLeft
              size={17}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            Back to Products
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Product Images */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#072E33]/60 shadow-[0_20px_60px_-15px_rgba(53,213,208,0.25)] backdrop-blur-xl">
              {/* Top shine line */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/60 to-transparent" />

              <motion.div
                key={selectedImage || product.thumbnailImage}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0"
              >
                <Image
                  src={selectedImage || product.thumbnailImage}
                  alt={product.name}
                  fill
                  priority
                  unoptimized
                  className="object-contain p-2"
                />
              </motion.div>

              {product.fileType && (
                <span className="absolute left-4 top-4 z-10 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
                  {product.fileType}
                </span>
              )}

              {hasDiscount && (
                <span className="absolute right-4 top-4 z-10 rounded-full bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-3 py-1 text-xs font-extrabold text-[#05161A] shadow-lg shadow-[#35D5D0]/30">
                  -{discountPercent}%
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-5 grid grid-cols-4 gap-3">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`Show preview ${index + 1}`}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#072E33] transition-all duration-300 hover:-translate-y-1 ${selectedImage === image
                      ? "border-[#35D5D0] shadow-lg shadow-[#35D5D0]/25 ring-2 ring-[#35D5D0]/20"
                      : "border-[#294D61]/70 opacity-60 hover:border-[#0F969C] hover:opacity-100"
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
          </motion.section>

          {/* Product Information */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#35D5D0]/25 bg-[#35D5D0]/10 py-2 pl-3 pr-4 text-xs font-bold uppercase tracking-[0.16em] text-[#35D5D0] backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="hero-ping absolute inline-flex h-full w-full rounded-full bg-[#35D5D0]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#35D5D0]" />
              </span>
              {product.category?.name || "Digital Product"}
            </div>

            <h1 className="font-[family-name:var(--font-archivo-black)] text-3xl leading-[1.15] tracking-tight md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-5 leading-8 text-[#A5C1C9]">
              {product.shortDescription}
            </p>

            {/* Price */}
            <div className="relative mt-8 flex flex-wrap items-center gap-4 overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 p-5 backdrop-blur-xl">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/50 to-transparent" />

              <span className="hero-shimmer-text bg-gradient-to-r from-[#35D5D0] via-[#B5FFFB] to-[#0F969C] bg-clip-text text-4xl font-extrabold text-transparent">
                ${finalPrice.toFixed(2)}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-lg text-[#78979D] line-through">
                    ${product.regularPrice.toFixed(2)}
                  </span>

                  <span className="rounded-full bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-3.5 py-1 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/25">
                    {discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            {/* File Information */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#294D61]/60 bg-[#072E33]/60 p-6 shadow-lg shadow-black/20 backdrop-blur-xl">
              <SectionTitle className="mb-5 text-lg">
                Product Information
              </SectionTitle>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-[#294D61]/50 pb-4">
                  <span className="text-[#A5C1C9]">File Format</span>
                  <span className="rounded-md border border-[#35D5D0]/20 bg-[#35D5D0]/10 px-3 py-1 font-semibold text-[#35D5D0]">
                    {product.fileType}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-[#294D61]/50 pb-4">
                  <span className="text-[#A5C1C9]">File Size</span>
                  <span className="font-semibold">{fileSizeMB} MB</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#A5C1C9]">Product Type</span>
                  <span className="font-semibold">Digital Download</span>
                </div>
              </div>
            </div>

            {/* Purchase Benefits */}
            <div className="mt-6 grid gap-3">
              {benefits.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="group flex items-center gap-3 rounded-xl border border-[#294D61]/50 bg-[#072E33]/40 px-4 py-3 text-sm text-[#A5C1C9] backdrop-blur-md transition-all duration-300 hover:border-[#35D5D0]/40 hover:bg-[#35D5D0]/5"
                >
                  <span className="rounded-lg border border-[#35D5D0]/20 bg-[#35D5D0]/10 p-2 transition-transform duration-300 group-hover:scale-110">
                    <Icon size={18} className="text-[#35D5D0]" />
                  </span>
                  {text}
                </div>
              ))}
            </div>

            {/* Checkout Error */}
            {error && (
              <p className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300 backdrop-blur-md">
                {error}
              </p>
            )}

            {/* Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={purchaseButtonDisabled}
              className="group relative mt-8 flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-4 text-lg font-bold text-[#05161A] shadow-xl shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#35D5D0]/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {/* shine sweep */}
              <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/30 blur-md transition-all duration-700 group-hover:left-[150%]" />

              {buying ? (
                <>
                  <Loader2 size={20} className="relative animate-spin" />
                  <span className="relative">
                    Redirecting to Checkout...
                  </span>
                </>
              ) : sessionLoading || purchaseStatusLoading ? (
                <>
                  <Loader2 size={20} className="relative animate-spin" />
                  <span className="relative">Checking Account...</span>
                </>
              ) : hasPurchased ? (
                <>
                  <Check size={20} className="relative" />
                  <span className="relative">Already Purchased</span>
                </>
              ) : !isBuyer ? (
                <span className="relative">Buyer Account Required</span>
              ) : (
                <>
                  <ShoppingCart size={20} className="relative" />
                  <span className="relative">
                    Buy Now - ${finalPrice.toFixed(2)}
                  </span>
                </>
              )}
            </button>

            {/* Download Purchased Product */}
            {hasPurchased && (
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="group relative mt-4 flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#35D5D0]/50 bg-[#35D5D0]/10 px-6 py-4 text-lg font-bold text-[#35D5D0] shadow-lg shadow-[#35D5D0]/10 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#35D5D0] hover:bg-[#35D5D0]/20 hover:shadow-xl hover:shadow-[#35D5D0]/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {downloading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Preparing Download...
                  </>
                ) : (
                  <>
                    <Download size={20} />
                    Download Product
                  </>
                )}
              </button>
            )}

            {/* Wishlist */}
            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={
                sessionLoading ||
                wishlistLoading ||
                wishlistSubmitting ||
                !isBuyer
              }
              className={`mt-4 flex w-full items-center justify-center gap-3 rounded-2xl border px-6 py-4 text-base font-bold backdrop-blur-md transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${isWishlisted
                ? "border-[#35D5D0]/50 bg-[#35D5D0]/10 text-[#35D5D0] hover:bg-[#35D5D0]/20 hover:shadow-[0_0_24px_-6px_#35D5D0]"
                : "border-[#294D61] bg-[#072E33]/70 text-[#F4FBFC] hover:border-[#35D5D0]/50 hover:bg-[#35D5D0]/10 hover:text-[#35D5D0]"
                }`}
            >
              {wishlistSubmitting || wishlistLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Heart
                  size={20}
                  className={isWishlisted ? "fill-[#35D5D0]" : ""}
                />
              )}

              {wishlistLoading
                ? "Checking Wishlist..."
                : wishlistSubmitting
                  ? "Updating Wishlist..."
                  : isWishlisted
                    ? "Remove from Wishlist"
                    : "Add to Wishlist"}
            </button>
          </motion.section>
        </div>

        {/* Full Description */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6 }}
          className="relative mt-20 overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#072E33]/60 p-6 shadow-lg shadow-black/20 backdrop-blur-xl md:p-10"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/50 to-transparent" />

          <SectionTitle>Product Description</SectionTitle>

          <p className="mt-6 max-w-4xl whitespace-pre-line leading-8 text-[#A5C1C9]">
            {product.fullDescription}
          </p>
        </motion.section>

        {/* Reviews & Ratings */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6 }}
          className="relative mt-12 overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#072E33]/60 p-6 shadow-xl shadow-black/20 backdrop-blur-xl md:p-10"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/50 to-transparent" />

          {/* Section Heading */}
          <div className="mb-10">
            <SectionTitle className="text-2xl md:text-3xl">
              Customer Reviews
            </SectionTitle>

            <p className="mt-3 text-sm text-[#A5C1C9]">
              See what customers think about this product.
            </p>
          </div>

          {/* Rating Summary */}
          <div className="mb-10 flex flex-col gap-6 rounded-2xl border border-[#294D61]/60 bg-[#05161A]/50 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="bg-gradient-to-r from-[#35D5D0] to-[#6DE8E3] bg-clip-text text-5xl font-extrabold text-transparent">
                {averageRating.toFixed(1)}
              </p>

              <div className="mt-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={19}
                    className={
                      star <= Math.round(averageRating)
                        ? "fill-[#35D5D0] text-[#35D5D0]"
                        : "text-[#49666B]"
                    }
                  />
                ))}
              </div>

              <p className="mt-2 text-sm text-[#A5C1C9]">
                {reviews.length}{" "}
                {reviews.length === 1 ? "Review" : "Reviews"}
              </p>
            </div>

            <div className="sm:border-l sm:border-[#294D61]/60 sm:pl-8">
              <p className="font-semibold text-[#F4FBFC]">
                {reviews.length > 0
                  ? "Customer satisfaction"
                  : "No ratings yet"}
              </p>

              <p className="mt-2 max-w-md text-sm leading-6 text-[#A5C1C9]">
                {reviews.length > 0
                  ? "Ratings and feedback from customers who purchased this digital product."
                  : "Be the first customer to share your experience with this product."}
              </p>
            </div>
          </div>

          {/* Review Form */}
          {(canReview || myReview) && (
            <div className="mb-10 rounded-2xl border border-[#35D5D0]/25 bg-[#05161A]/60 p-6 shadow-[0_0_40px_-15px_rgba(53,213,208,0.3)]">
              <h3 className="text-xl font-bold">
                {myReview ? "Update Your Review" : "Write a Review"}
              </h3>

              <p className="mt-2 text-sm text-[#A5C1C9]">
                Share your experience with this product.
              </p>

              {/* Star Selection */}
              <div className="mt-6">
                <p className="mb-3 text-sm font-semibold text-[#F4FBFC]">
                  Your Rating
                </p>

                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      disabled={reviewSubmitting}
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="transition-transform hover:scale-125 disabled:opacity-50"
                    >
                      <Star
                        size={30}
                        className={
                          star <= reviewRating
                            ? "fill-[#35D5D0] text-[#35D5D0] drop-shadow-[0_0_8px_rgba(53,213,208,0.5)]"
                            : "text-[#49666B]"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div className="mt-6">
                <label
                  htmlFor="reviewComment"
                  className="mb-3 block text-sm font-semibold text-[#F4FBFC]"
                >
                  Your Review
                </label>

                <textarea
                  id="reviewComment"
                  rows={4}
                  maxLength={2000}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Write your experience about this product..."
                  disabled={reviewSubmitting}
                  className="w-full resize-y rounded-xl border border-[#294D61] bg-[#072E33]/80 p-4 text-sm text-[#F4FBFC] outline-none transition-all duration-300 placeholder:text-[#6DA5C0] hover:border-[#35D5D0]/40 focus:border-[#35D5D0] focus:ring-4 focus:ring-[#35D5D0]/15 disabled:opacity-50"
                />

                <p className="mt-2 text-right text-xs text-[#78979D]">
                  {reviewComment.length}/2000
                </p>
              </div>

              {/* Error */}
              {reviewError && (
                <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {reviewError}
                </p>
              )}

              {/* Success */}
              {reviewSuccess && (
                <p className="mt-4 rounded-xl border border-[#35D5D0]/20 bg-[#35D5D0]/10 p-3 text-sm text-[#35D5D0]">
                  {reviewSuccess}
                </p>
              )}

              {/* Actions */}
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSubmitReview}
                  disabled={reviewSubmitting || !reviewComment.trim()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-3 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#35D5D0]/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {reviewSubmitting && (
                    <Loader2 size={17} className="animate-spin" />
                  )}

                  {myReview ? "Update Review" : "Submit Review"}
                </button>

                {myReview && (
                  <button
                    type="button"
                    onClick={handleDeleteReview}
                    disabled={reviewSubmitting}
                    className="rounded-xl border border-red-500/30 px-6 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    Delete Review
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Purchase Requirement */}
          {!canReview && !myReview && (
            <div className="mb-10 rounded-2xl border border-[#294D61]/60 bg-[#05161A]/40 p-5">
              <p className="text-sm leading-6 text-[#A5C1C9]">
                Only customers who have successfully purchased this
                product can submit a review. Purchase this product to
                share your experience.
              </p>
            </div>
          )}

          {/* Reviews List */}
          <div>
            <h3 className="mb-6 text-xl font-bold">
              All Reviews ({reviews.length})
            </h3>

            {reviewsLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div
                    key={i}
                    className="space-y-3 rounded-2xl border border-[#294D61]/50 p-5"
                  >
                    <div className="h-4 w-32 animate-pulse rounded bg-[#294D61]/50" />
                    <div className="h-3 w-full animate-pulse rounded bg-[#294D61]/30" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-[#294D61]/30" />
                  </div>
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#294D61] bg-[#05161A]/30 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#35D5D0]/10">
                  <Star size={26} className="text-[#35D5D0]" />
                </div>

                <p className="mt-4 font-semibold text-[#F4FBFC]">
                  No reviews yet
                </p>

                <p className="mt-2 text-sm text-[#A5C1C9]">
                  Be the first to review this product.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review, index) => (
                  <motion.article
                    key={review._id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(index, 5) * 0.06,
                    }}
                    className="rounded-2xl border border-[#294D61]/60 bg-[#05161A]/40 p-5 transition-all duration-300 hover:border-[#35D5D0]/40 hover:bg-[#35D5D0]/5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#35D5D0]/30 bg-[#35D5D0]/10 text-sm font-bold text-[#35D5D0]">
                          {review.buyerName?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div>
                          <h4 className="font-bold text-[#F4FBFC]">
                            {review.buyerName}
                          </h4>

                          <p className="mt-0.5 text-xs text-[#78979D]">
                            {new Date(
                              review.createdAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            className={
                              star <= review.rating
                                ? "fill-[#35D5D0] text-[#35D5D0]"
                                : "text-[#49666B]"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#A5C1C9]">
                      {review.comment}
                    </p>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </motion.section>

        {/* Tags */}
        {product.tags?.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="mt-12"
          >
            <SectionTitle className="mb-5 text-lg">Tags</SectionTitle>

            <div className="flex flex-wrap gap-3">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#294D61] bg-[#072E33]/60 px-4 py-2 text-sm text-[#A5C1C9] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#35D5D0]/50 hover:bg-[#35D5D0]/10 hover:text-[#35D5D0]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </motion.section>
        )}
      </div>

      {/* Bottom Border (same as hero) */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#35D5D0]/30 to-transparent" />
    </main>
  );
}