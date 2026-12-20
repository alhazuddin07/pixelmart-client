
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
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
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05161A]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-96 w-96 rounded-full bg-[#0F969C]/20 blur-[120px]"
        />
        <div className="relative rounded-full bg-[#35D5D0]/10 p-5 ring-1 ring-[#35D5D0]/30">
          <Loader2
            size={36}
            className="animate-spin text-[#35D5D0]"
          />
        </div>
      </main>
    );
  }

  // Product not found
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

        <p className="relative mt-3 max-w-md text-[#A8C3C8]">
          {error}
        </p>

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

  const finalPrice =
    product.discountPrice ?? product.regularPrice;

  const hasDiscount =
    product.discountPrice !== undefined &&
    product.discountPrice < product.regularPrice;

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
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#072E33] transition-all duration-300 hover:-translate-y-1 ${selectedImage === image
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
                  <span className="text-[#A8C3C8]">
                    File Format
                  </span>
                  <span className="rounded-md bg-[#35D5D0]/10 px-3 py-1 font-semibold text-[#35D5D0]">
                    {product.fileType}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <span className="text-[#A8C3C8]">
                    File Size
                  </span>
                  <span className="font-semibold">
                    {fileSizeMB} MB
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#A8C3C8]">
                    Product Type
                  </span>
                  <span className="font-semibold">
                    Digital Download
                  </span>
                </div>
              </div>
            </div>

            {/* Purchase Benefits */}
            <div className="mt-6 grid gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-[#A8C3C8] transition-colors duration-300 hover:border-[#35D5D0]/30">
                <span className="rounded-lg bg-[#35D5D0]/10 p-2">
                  <ShieldCheck
                    size={18}
                    className="text-[#35D5D0]"
                  />
                </span>
                Secure payment with Stripe
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-[#A8C3C8] transition-colors duration-300 hover:border-[#35D5D0]/30">
                <span className="rounded-lg bg-[#35D5D0]/10 p-2">
                  <Download
                    size={18}
                    className="text-[#35D5D0]"
                  />
                </span>
                Digital download after successful purchase
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-[#A8C3C8] transition-colors duration-300 hover:border-[#35D5D0]/30">
                <span className="rounded-lg bg-[#35D5D0]/10 p-2">
                  <Check
                    size={18}
                    className="text-[#35D5D0]"
                  />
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
              disabled={purchaseButtonDisabled}
              className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-4 text-lg font-bold text-[#05161A] shadow-xl shadow-[#35D5D0]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-[#35D5D0]/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {buying ? (
                <>
                  <Loader2
                    size={20}
                    className="animate-spin"
                  />
                  Redirecting to Checkout...
                </>
              ) : sessionLoading || purchaseStatusLoading ? (
                <>
                  <Loader2
                    size={20}
                    className="animate-spin"
                  />
                  Checking Account...
                </>
              ) : hasPurchased ? (
                <>
                  <Check size={20} />
                  Already Purchased
                </>
              ) : !isBuyer ? (
                <>Buyer Account Required</>
              ) : (
                <>
                  <ShoppingCart size={20} />
                  Buy Now - ${finalPrice.toFixed(2)}
                </>
              )}
            </button>


            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={
                sessionLoading ||
                wishlistLoading ||
                wishlistSubmitting ||
                !isBuyer
              }
              className={`mt-4 flex w-full items-center justify-center gap-3 rounded-2xl border px-6 py-4 text-base font-bold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${isWishlisted
                  ? "border-[#35D5D0]/40 bg-[#35D5D0]/10 text-[#35D5D0] hover:bg-[#35D5D0]/20"
                  : "border-[#294D61] bg-[#072E33] text-[#F4FBFC] hover:border-[#35D5D0]/50 hover:bg-[#0C7075]/30 hover:text-[#35D5D0]"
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

        {/* Reviews & Ratings */}
        <section className="mt-20 rounded-3xl border border-white/10 bg-gradient-to-b from-[#0A3A40] to-[#072E33] p-6 shadow-xl shadow-black/20 md:p-10">
          {/* Section Heading */}
          <div className="mb-10">
            <h2 className="flex items-center gap-3 text-2xl font-bold md:text-3xl">
              <span className="h-6 w-1 rounded-full bg-gradient-to-b from-[#35D5D0] to-[#0F969C]" />
              Customer Reviews
            </h2>

            <p className="mt-3 text-sm text-[#A8C3C8]">
              See what customers think about this product.
            </p>
          </div>

          {/* Rating Summary */}
          <div className="mb-10 flex flex-col gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-5xl font-extrabold text-[#35D5D0]">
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

              <p className="mt-2 text-sm text-[#A8C3C8]">
                {reviews.length}{" "}
                {reviews.length === 1 ? "Review" : "Reviews"}
              </p>
            </div>

            <div className="sm:border-l sm:border-white/10 sm:pl-8">
              <p className="font-semibold text-[#F4FBFC]">
                {reviews.length > 0
                  ? "Customer satisfaction"
                  : "No ratings yet"}
              </p>

              <p className="mt-2 max-w-md text-sm leading-6 text-[#A8C3C8]">
                {reviews.length > 0
                  ? "Ratings and feedback from customers who purchased this digital product."
                  : "Be the first customer to share your experience with this product."}
              </p>
            </div>
          </div>

          {/* Review Form */}
          {(canReview || myReview) && (
            <div className="mb-10 rounded-2xl border border-[#35D5D0]/20 bg-[#05161A]/60 p-6">
              <h3 className="text-xl font-bold">
                {myReview ? "Update Your Review" : "Write a Review"}
              </h3>

              <p className="mt-2 text-sm text-[#A8C3C8]">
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
                      className="transition-transform hover:scale-110 disabled:opacity-50"
                    >
                      <Star
                        size={30}
                        className={
                          star <= reviewRating
                            ? "fill-[#35D5D0] text-[#35D5D0]"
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
                  onChange={(e) =>
                    setReviewComment(e.target.value)
                  }
                  placeholder="Write your experience about this product..."
                  disabled={reviewSubmitting}
                  className="w-full resize-y rounded-xl border border-[#294D61] bg-[#072E33] p-4 text-sm text-[#F4FBFC] outline-none transition focus:border-[#35D5D0] focus:ring-2 focus:ring-[#35D5D0]/10 disabled:opacity-50"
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
                  disabled={
                    reviewSubmitting || !reviewComment.trim()
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-3 text-sm font-bold text-[#05161A] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {reviewSubmitting && (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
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
            <div className="mb-10 rounded-2xl border border-[#294D61] bg-white/[0.03] p-5">
              <p className="text-sm leading-6 text-[#A8C3C8]">
                Only customers who have successfully purchased this
                product can submit a review. Purchase this product
                to share your experience.
              </p>
            </div>
          )}

          {/* Reviews List */}
          <div>
            <h3 className="mb-6 text-xl font-bold">
              All Reviews ({reviews.length})
            </h3>

            {reviewsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2
                  size={30}
                  className="animate-spin text-[#35D5D0]"
                />
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#294D61] py-12 text-center">
                <Star
                  size={35}
                  className="mx-auto text-[#49666B]"
                />

                <p className="mt-4 font-semibold text-[#F4FBFC]">
                  No reviews yet
                </p>

                <p className="mt-2 text-sm text-[#A8C3C8]">
                  Be the first to review this product.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-[#35D5D0]/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-[#F4FBFC]">
                          {review.buyerName}
                        </h4>

                        <p className="mt-1 text-xs text-[#78979D]">
                          {new Date(
                            review.createdAt
                          ).toLocaleDateString()}
                        </p>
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

                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#A8C3C8]">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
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
