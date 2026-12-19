
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  CalendarDays,
  DollarSign,
  ShoppingCart,
  FileText,
  Tag,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface IProduct {
  _id: string;
  name: string;
  categoryId: string;
  category?: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailImage: string;
  previewImages: string[];
  regularPrice: number;
  discountPrice?: number;
  tags: string[];
  fileType: string;
  fileSize: number;
  status: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  digitalFile?: {
    originalName: string;
    mimeType: string;
    size: number;
  };
}

interface IProductListItem {
  _id: string;
  sales: number;
  category: string;
}

interface IApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} Bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const statusStyles: Record<string, string> = {
  approved: "bg-green-500/10 text-green-400 border-green-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  archived: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

export default function SellerProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const [product, setProduct] = useState<IProduct | null>(null);
  const [sales, setSales] = useState(0);
  const [category, setCategory] = useState("Unknown Category");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, listResponse] = await Promise.all([
          fetch(`${API_URL}/products/${productId}`, {
            credentials: "include",
          }),
          fetch(`${API_URL}/products`, {
            credentials: "include",
          }),
        ]);

        const productResult: IApiResponse<IProduct> =
          await productResponse.json();

        const listResult: IApiResponse<IProductListItem[]> =
          await listResponse.json();

        if (!productResponse.ok || !productResult.success) {
          throw new Error(
            productResult.message || "Failed to load product."
          );
        }

        if (!listResponse.ok || !listResult.success) {
          throw new Error(
            listResult.message || "Failed to load product information."
          );
        }

        const productData = productResult.data;
        const listItem = listResult.data.find(
          (item) => item._id === productId
        );

        setProduct(productData);
        setSales(listItem?.sales ?? 0);
        setCategory(listItem?.category ?? "Unknown Category");
        setSelectedImage(productData.thumbnailImage);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    if (productId) fetchProductDetails();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-[#35D5D0]"
          />
          <p className="mt-4 text-sm text-[#6DA5C0]">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-[#072E33] p-8 text-center">
        <Package size={35} className="mx-auto text-red-400" />
        <h2 className="mt-4 font-semibold text-[#F4FBFC]">
          Unable to load product
        </h2>
        <p className="mt-2 text-sm text-red-400">
          {error || "Product not found."}
        </p>
        <Link
          href="/dashboard/seller/products"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F969C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#35D5D0] hover:text-[#05161A]"
        >
          <ArrowLeft size={16} />
          Back to Products
        </Link>
      </div>
    );
  }

  const images = [
    product.thumbnailImage,
    ...(product.previewImages || []),
  ].filter(Boolean);

  return (
    <div className="space-y-8">
      {/* Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard/seller/products"
            className="mb-4 inline-flex items-center gap-2 text-sm text-[#6DA5C0] transition hover:text-[#35D5D0]"
          >
            <ArrowLeft size={16} />
            Back to My Products
          </Link>

          <h2 className="font-[family-name:var(--font-archivo-black)] text-xl text-[#F4FBFC] md:text-2xl">
            Product Details
          </h2>

          <p className="mt-2 text-sm text-[#6DA5C0]">
            View your product information and performance.
          </p>
        </div>

        <Link
          href={`/dashboard/seller/products/${product._id}/edit`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F969C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
        >
          Edit Product
        </Link>
      </section>

      {/* Product Overview */}
      <section className="grid gap-6 xl:grid-cols-2">
        {/* Images */}
        <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5">
          <div className="overflow-hidden rounded-xl bg-[#05161A]">
            <img
              src={selectedImage}
              alt={product.name}
              className="h-72 w-full object-contain"
            />
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  onClick={() => setSelectedImage(image)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    selectedImage === image
                      ? "border-[#35D5D0]"
                      : "border-[#294D61]"
                  }`}
                >
                  <img
                    src={image}
                    alt={`Product preview ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Information */}
        <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                statusStyles[product.status]
              }`}
            >
              {product.status}
            </span>

            <span className="text-sm text-[#6DA5C0]">
              {category}
            </span>
          </div>

          <h1 className="mt-5 font-[family-name:var(--font-archivo-black)] text-2xl text-[#F4FBFC]">
            {product.name}
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#6DA5C0]">
            {product.shortDescription}
          </p>

          <div className="mt-6 border-t border-[#294D61] pt-5">
            <p className="text-sm text-[#6DA5C0]">Product Price</p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="font-[family-name:var(--font-archivo-black)] text-3xl text-[#35D5D0]">
                {formatCurrency(
                  product.discountPrice ?? product.regularPrice
                )}
              </span>

              {product.discountPrice !== undefined && (
                <span className="text-sm text-[#6DA5C0] line-through">
                  {formatCurrency(product.regularPrice)}
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#294D61] p-4">
              <ShoppingCart size={20} className="text-[#35D5D0]" />
              <p className="mt-3 text-xl font-bold text-[#F4FBFC]">
                {sales}
              </p>
              <p className="mt-1 text-xs text-[#6DA5C0]">
                Total Sales
              </p>
            </div>

            <div className="rounded-xl border border-[#294D61] p-4">
              <CalendarDays size={20} className="text-[#35D5D0]" />
              <p className="mt-3 text-sm font-bold text-[#F4FBFC]">
                {formatDate(product.createdAt)}
              </p>
              <p className="mt-1 text-xs text-[#6DA5C0]">
                Created Date
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
        <h3 className="font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
          Full Description
        </h3>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[#6DA5C0]">
          {product.fullDescription}
        </p>
      </section>

      {/* Product Information */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
          <h3 className="font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
            File Information
          </h3>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[#6DA5C0]">
                File Type
              </span>
              <span className="text-sm font-medium text-[#F4FBFC]">
                {product.fileType}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[#6DA5C0]">
                File Size
              </span>
              <span className="text-sm font-medium text-[#F4FBFC]">
                {formatFileSize(product.fileSize)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[#6DA5C0]">
                Digital File
              </span>
              <span className="max-w-48 truncate text-sm font-medium text-[#F4FBFC]">
                {product.digitalFile?.originalName || "Uploaded"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#294D61] bg-[#072E33] p-6">
          <h3 className="font-[family-name:var(--font-archivo-black)] text-lg text-[#F4FBFC]">
            Tags
          </h3>

          <div className="mt-5 flex flex-wrap gap-2">
            {product.tags?.length ? (
              product.tags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#0F969C]/30 bg-[#0F969C]/10 px-3 py-2 text-xs text-[#35D5D0]"
                >
                  <Tag size={13} />
                  {tag}
                </span>
              ))
            ) : (
              <p className="text-sm text-[#6DA5C0]">
                No tags added.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Rejection Reason */}
      {product.status === "rejected" && product.rejectionReason && (
        <section className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
          <div className="flex items-center gap-2 text-red-400">
            <FileText size={20} />
            <h3 className="font-semibold">Rejection Reason</h3>
          </div>

          <p className="mt-3 text-sm leading-7 text-[#F4FBFC]">
            {product.rejectionReason}
          </p>
        </section>
      )}
    </div>
  );
}
