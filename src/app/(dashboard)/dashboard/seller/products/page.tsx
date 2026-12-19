
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  Plus,
  Search,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface IProduct {
  _id: string;
  name: string;
  category: string;
  shortDescription: string;
  thumbnailImage: string;
  regularPrice: number;
  discountPrice?: number;
  status: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  sales: number;
  createdAt: string;
}

interface IApiResponse {
  success: boolean;
  message: string;
  data: IProduct[];
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const statusStyles: Record<string, string> = {
  approved: "bg-green-500/10 text-green-400 border-green-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  archived: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

export default function SellerProductsPage() {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`, {
          method: "GET",
          credentials: "include",
        });

        const result: IApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load products.");
        }

        setProducts(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [retry]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || product.status === filter;

    return matchesSearch && matchesFilter;
  });

  const handleDelete = async (productId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(productId);

      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete product.");
      }

      setProducts((prev) =>
        prev.filter((product) => product._id !== productId)
      );

      toast.add({
        title: "Product deleted",
        description: "Your product has been deleted successfully.",
      });
    } catch (err) {
      toast.add({
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-archivo-black)] text-xl text-[#F4FBFC] md:text-2xl">
            My Products
          </h2>

          <p className="mt-2 text-sm text-[#6DA5C0]">
            Manage and monitor all your submitted products.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F969C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </section>

      {/* Search & Filter */}
      <section className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-xl border border-[#294D61] bg-[#072E33] py-3 pl-11 pr-4 text-sm text-[#F4FBFC] outline-none placeholder:text-[#6DA5C0] focus:border-[#0F969C]"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-[#294D61] bg-[#072E33] px-4 py-3 text-sm text-[#F4FBFC] outline-none focus:border-[#0F969C]"
        >
          <option value="all">All Products</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </select>
      </section>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-72 items-center justify-center">
          <div className="text-center">
            <RefreshCw
              size={30}
              className="mx-auto animate-spin text-[#35D5D0]"
            />
            <p className="mt-4 text-sm text-[#6DA5C0]">
              Loading your products...
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/30 bg-[#072E33] p-8 text-center">
          <p className="font-semibold text-[#F4FBFC]">
            Failed to load products
          </p>

          <p className="mt-2 text-sm text-red-400">{error}</p>

          <button
            onClick={() => setRetry((prev) => prev + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F969C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#35D5D0] hover:text-[#05161A]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Products Table */}
      {!loading && !error && (
        <section className="overflow-hidden rounded-2xl border border-[#294D61] bg-[#072E33]">
          <div className="flex items-center justify-between border-b border-[#294D61] p-5">
            <h3 className="font-[family-name:var(--font-archivo-black)] text-base text-[#F4FBFC]">
              Product List
            </h3>

            <span className="text-sm text-[#6DA5C0]">
              {filteredProducts.length} products
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <Package size={40} className="text-[#0F969C]" />

              <h3 className="mt-4 font-semibold text-[#F4FBFC]">
                {products.length === 0
                  ? "No products yet"
                  : "No matching products"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-[#6DA5C0]">
                {products.length === 0
                  ? "Start selling by adding your first digital product."
                  : "Try changing your search or status filter."}
              </p>

              {products.length === 0 && (
                <Link
                  href="/dashboard/seller/products/add"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F969C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#35D5D0] hover:text-[#05161A]"
                >
                  <Plus size={16} />
                  Add Product
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="border-b border-[#294D61] bg-[#0C7075]/20">
                  <tr className="text-xs uppercase tracking-wider text-[#6DA5C0]">
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Sales</th>
                    <th className="px-5 py-4">Rating</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#294D61]">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-[#0C7075]/10"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-12 w-12 shrink-0 rounded-lg bg-[#0C7075] bg-cover bg-center"
                            style={{
                              backgroundImage: `url("${product.thumbnailImage}")`,
                            }}
                          />

                          <div className="max-w-52">
                            <p className="truncate text-sm font-semibold text-[#F4FBFC]">
                              {product.name}
                            </p>

                            <p className="mt-1 truncate text-xs text-[#6DA5C0]">
                              {product.shortDescription}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#F4FBFC]">
                        {product.category}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#F4FBFC]">
                        {formatCurrency(
                          product.discountPrice ?? product.regularPrice
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#F4FBFC]">
                        {product.sales}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#6DA5C0]">
                        N/A
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                            statusStyles[product.status] ||
                            statusStyles.pending
                          }`}
                        >
                          {product.status}
                        </span>

                        {product.status === "rejected" &&
                          product.rejectionReason && (
                            <p
                              title={product.rejectionReason}
                              className="mt-2 max-w-36 truncate text-xs text-red-400"
                            >
                              {product.rejectionReason}
                            </p>
                          )}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#6DA5C0]">
                        {formatDate(product.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/dashboard/seller/products/${product._id}`}
                            title="View Product"
                            className="text-[#6DA5C0] transition hover:text-[#35D5D0]"
                          >
                            <Eye size={18} />
                          </Link>

                          <Link
                            href={`/dashboard/seller/products/${product._id}/edit`}
                            title="Edit Product"
                            className="text-[#6DA5C0] transition hover:text-[#35D5D0]"
                          >
                            <Pencil size={18} />
                          </Link>

                          <button
                            type="button"
                            title={
                              product.status === "approved"
                                ? "Approved products cannot be deleted"
                                : "Delete Product"
                            }
                            disabled={
                              deletingId === product._id ||
                              product.status === "approved"
                            }
                            onClick={() => handleDelete(product._id)}
                            className="text-red-400 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            {deletingId === product._id ? (
                              <RefreshCw size={18} className="animate-spin" />
                            ) : (
                              <Trash2 size={18} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
