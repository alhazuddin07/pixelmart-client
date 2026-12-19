
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import {
    FolderOpen,
    Plus,
    Search,
    RefreshCw,
    Edit3,
    Trash2,
    X,
    Check,
    Loader2,
    Layers3,
    CheckCircle2,
    Eye,
    EyeOff,
    Image as ImageIcon,
    Tag,
    AlertTriangle,
    Upload,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

interface ICategory {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    image?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

interface ICategoryForm {
    name: string;
    slug: string;
    description: string;
    image: string;
    isActive: boolean;
}

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE_URL.endsWith("/api/v1")
    ? API_BASE_URL
    : `${API_BASE_URL}/api/v1`;

// Cloudinary configuration
const CLOUDINARY_CLOUD_NAME = "rmzdnofn";
const CLOUDINARY_UPLOAD_PRESET = "pixelmart_unsigned";

const initialForm: ICategoryForm = {
    name: "",
    slug: "",
    description: "",
    image: "",
    isActive: true,
};

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<ICategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [imageUploading, setImageUploading] = useState(false);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] =
        useState<ICategory | null>(null);

    const [form, setForm] = useState<ICategoryForm>(initialForm);
    const [deleteCategory, setDeleteCategory] =
        useState<ICategory | null>(null);

    // Fetch categories
    const fetchCategories = useCallback(async (): Promise<ICategory[]> => {
        const response = await fetch(`${API_URL}/categories`, {
            credentials: "include",
            cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Failed to load categories.");
        }

        const data = result.data;

        return Array.isArray(data) ? data : data?.categories ?? [];
    }, []);

    // Initial loading
    useEffect(() => {
        let ignore = false;

        const loadCategories = async () => {
            try {
                const data = await fetchCategories();

                if (!ignore) {
                    setCategories(data);
                }
            } catch (error) {
                if (!ignore) {
                    toast.add({
                        title: "Error",
                        description:
                            error instanceof Error
                                ? error.message
                                : "Something went wrong.",
                    });
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        void loadCategories();

        return () => {
            ignore = true;
        };
    }, [fetchCategories]);

    // Statistics
    const stats = useMemo(
        () => ({
            total: categories.length,
            active: categories.filter((category) => category.isActive).length,
            inactive: categories.filter((category) => !category.isActive).length,
        }),
        [categories]
    );

    // Search and filter
    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const matchesFilter =
                filter === "all" ||
                (filter === "active" && category.isActive) ||
                (filter === "inactive" && !category.isActive);

            const searchValue = search.toLowerCase();

            const matchesSearch =
                category.name?.toLowerCase().includes(searchValue) ||
                category.slug?.toLowerCase().includes(searchValue) ||
                category.description?.toLowerCase().includes(searchValue);

            return matchesFilter && matchesSearch;
        });
    }, [categories, filter, search]);

    // Refresh
    const handleRefresh = async () => {
        setLoading(true);

        try {
            const data = await fetchCategories();
            setCategories(data);
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setLoading(false);
        }
    };

    // Generate slug
    const generateSlug = (value: string) => {
        return value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    };

    // Upload category image to Cloudinary
    const handleImageUpload = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.add({
                title: "Invalid File",
                description: "Please select a valid image file.",
            });
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.add({
                title: "File Too Large",
                description: "Image size must be less than 5MB.",
            });
            event.target.value = "";
            return;
        }

        const uploadData = new FormData();

        uploadData.append("file", file);
        uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        try {
            setImageUploading(true);

            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
                {
                    method: "POST",
                    body: uploadData,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error?.message || "Cloudinary image upload failed."
                );
            }

            if (!result.secure_url) {
                throw new Error("Cloudinary did not return an image URL.");
            }

            // Automatically save Cloudinary URL in form state
            setForm((prev) => ({
                ...prev,
                image: result.secure_url,
            }));

            toast.add({
                title: "Upload Successful",
                description: "Category image uploaded to Cloudinary.",
            });
        } catch (error) {
            toast.add({
                title: "Upload Failed",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setImageUploading(false);
            event.target.value = "";
        }
    };

    // Open create modal
    const handleCreate = () => {
        setEditingCategory(null);
        setForm(initialForm);
        setModalOpen(true);
    };

    // Open edit modal
    const handleEdit = (category: ICategory) => {
        setEditingCategory(category);

        setForm({
            name: category.name,
            slug: category.slug,
            description: category.description || "",
            image: category.image || "",
            isActive: category.isActive,
        });

        setModalOpen(true);
    };

    // Save category
    const handleSave = async () => {
        if (imageUploading) {
            toast.add({
                title: "Please Wait",
                description: "Image upload is still in progress.",
            });
            return;
        }

        if (!form.name.trim()) {
            toast.add({
                title: "Error",
                description: "Category name is required.",
            });
            return;
        }

        if (!form.slug.trim()) {
            toast.add({
                title: "Error",
                description: "Category slug is required.",
            });
            return;
        }

        try {
            setActionLoading(true);

            const isEditing = Boolean(editingCategory);

            const response = await fetch(
                isEditing
                    ? `${API_URL}/categories/${editingCategory!._id}`
                    : `${API_URL}/categories`,
                {
                    method: isEditing ? "PATCH" : "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: form.name.trim(),
                        slug: form.slug.trim(),
                        description: form.description.trim(),
                        image: form.image.trim(),
                        isActive: form.isActive,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to save category."
                );
            }

            const data = await fetchCategories();
            setCategories(data);

            toast.add({
                title: "Success",
                description: isEditing
                    ? "Category updated successfully!"
                    : "Category created successfully!",
            });

            setModalOpen(false);
            setEditingCategory(null);
            setForm(initialForm);
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    // Toggle category status
    const handleToggleStatus = async (category: ICategory) => {
        try {
            setActionLoading(true);

            const response = await fetch(
                `${API_URL}/categories/${category._id}`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        isActive: !category.isActive,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to update category status."
                );
            }

            const data = await fetchCategories();
            setCategories(data);

            toast.add({
                title: "Success",
                description: `Category ${category.isActive ? "deactivated" : "activated"} successfully!`,
            });
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    // Delete category
    const handleDelete = async () => {
        if (!deleteCategory) return;

        try {
            setActionLoading(true);

            const response = await fetch(
                `${API_URL}/categories/${deleteCategory._id}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to delete category."
                );
            }

            const data = await fetchCategories();
            setCategories(data);

            toast.add({
                title: "Success",
                description: "Category deleted successfully!",
            });

            setDeleteCategory(null);
        } catch (error) {
            toast.add({
                title: "Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    const formatDate = (date?: string) => {
        if (!date) return "N/A";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "N/A";

        return parsed.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">

            {/* Header */}
            <section className="relative overflow-hidden rounded-3xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A353B] via-[#072E33] to-[#051B24] p-5 shadow-xl shadow-black/20 sm:p-7">
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#35D5D0]/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#35D5D0]/25 bg-[#0F969C]/15 shadow-lg shadow-[#35D5D0]/10">
                            <FolderOpen className="h-7 w-7 text-[#35D5D0]" />
                        </div>

                        <div className="min-w-0">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#35D5D0]">
                                Administration
                            </p>

                            <h1 className="font-(family-name:--font-archivo-black) text-2xl tracking-tight text-[#F4FBFC] sm:text-3xl">
                                Manage Categories
                            </h1>

                            <p className="mt-2 text-sm leading-6 text-[#8DBBD2]">
                                Organize and manage your marketplace categories.
                            </p>
                        </div>
                    </div>

                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-xl border border-[#294D61] bg-[#05161A]/50 px-4 py-3 text-sm font-semibold text-[#B8D1D8] transition hover:border-[#35D5D0]/50 hover:text-[#35D5D0] disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                        <button
                            type="button"
                            onClick={handleCreate}
                            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-5 py-3 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/10 transition hover:-translate-y-0.5 hover:shadow-[#35D5D0]/20"
                        >
                            <Plus size={18} />
                            Add Category
                        </button>
                    </div>
                </div>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                {[
                    {
                        label: "Total Categories",
                        value: stats.total,
                        icon: Layers3,
                        color: "text-[#35D5D0]",
                        bg: "bg-[#35D5D0]/10",
                    },
                    {
                        label: "Active Categories",
                        value: stats.active,
                        icon: CheckCircle2,
                        color: "text-emerald-400",
                        bg: "bg-emerald-400/10",
                    },
                    {
                        label: "Inactive Categories",
                        value: stats.inactive,
                        icon: EyeOff,
                        color: "text-yellow-400",
                        bg: "bg-yellow-400/10",
                    },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="min-w-0 rounded-2xl border border-[#294D61]/60 bg-gradient-to-br from-[#0A3037] to-[#07242C] p-5 shadow-lg shadow-black/10 transition-all hover:-translate-y-1 hover:border-[#35D5D0]/30"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-medium text-[#8DBBD2]">
                                    {stat.label}
                                </p>

                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}>
                                    <Icon size={20} className={stat.color} />
                                </div>
                            </div>

                            <p className="mt-4 text-3xl font-bold text-[#F4FBFC]">
                                {loading ? "—" : stat.value}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Categories Section */}
            <section className="min-w-0 overflow-hidden rounded-3xl border border-[#294D61]/60 bg-[#07252D]/80 shadow-xl shadow-black/20">

                {/* Toolbar */}
                <div className="space-y-4 border-b border-[#294D61]/50 p-4 sm:p-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <FolderOpen size={19} className="text-[#35D5D0]" />
                            <h2 className="text-lg font-semibold text-[#F4FBFC] sm:text-xl">
                                All Categories
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-[#8DBBD2]">
                            Create, update and control your product categories.
                        </p>
                    </div>

                    {/* Search */}
                    <div className="relative w-full min-w-0">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search categories by name or slug..."
                            className="block box-border h-12 w-full min-w-0 rounded-xl border border-[#294D61] bg-[#05161A]/70 pl-11 pr-4 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/60 focus:border-[#35D5D0]/70 focus:ring-4 focus:ring-[#35D5D0]/10"
                        />
                    </div>

                    {/* Filters */}
                    <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                        {(["all", "active", "inactive"] as const).map((status) => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setFilter(status)}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold capitalize transition-all ${filter === status
                                        ? "bg-gradient-to-r from-[#0F969C] to-[#35D5D0] text-[#05161A] shadow-lg shadow-[#35D5D0]/10"
                                        : "border border-[#294D61] bg-[#05161A]/40 text-[#8DBBD2] hover:border-[#35D5D0]/50 hover:text-[#35D5D0]"
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading / Empty / Table */}
                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <Loader2 className="h-10 w-10 animate-spin text-[#35D5D0]" />
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#294D61]/50 bg-[#05161A]/50">
                            <FolderOpen className="h-8 w-8 text-[#6DA5C0]" />
                        </div>

                        <h3 className="font-semibold text-[#F4FBFC]">
                            No categories found
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-[#8DBBD2]">
                            No categories match your search or current filter.
                            Create a new category to get started.
                        </p>

                        {categories.length === 0 && (
                            <button
                                type="button"
                                onClick={handleCreate}
                                className="mt-5 flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-5 py-3 text-sm font-bold text-[#05161A]"
                            >
                                <Plus size={17} />
                                Create Category
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#294D61_transparent]">
                        <table className="w-full min-w-[750px] text-left">
                            <thead>
                                <tr className="border-b border-[#294D61]/50 bg-[#05161A]/40 text-xs uppercase tracking-wider text-[#6DA5C0]">
                                    <th className="px-5 py-4 font-semibold">Category</th>
                                    <th className="px-5 py-4 font-semibold">Slug</th>
                                    <th className="px-5 py-4 font-semibold">Created</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCategories.map((category) => (
                                    <tr
                                        key={category._id}
                                        className="border-b border-[#294D61]/30 transition-colors last:border-0 hover:bg-[#35D5D0]/[0.035]"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#294D61] bg-[#05161A]">
                                                    {category.image ? (
                                                        <img
                                                            src={category.image}
                                                            alt={category.name}
                                                            className="h-full w-full object-cover"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                        />
                                                    ) : (
                                                        <FolderOpen className="h-5 w-5 text-[#35D5D0]" />
                                                    )}
                                                </div>

                                                <div className="min-w-0 max-w-[250px]">
                                                    <p className="truncate font-semibold text-[#F4FBFC]">
                                                        {category.name}
                                                    </p>

                                                    <p className="mt-1 truncate text-xs text-[#6DA5C0]">
                                                        {category.description || "No description"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-lg border border-[#294D61]/60 bg-[#05161A]/50 px-3 py-1.5 text-xs text-[#B8D1D8]">
                                                {category.slug}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#B8D1D8]">
                                            {formatDate(category.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${category.isActive
                                                        ? "border-[#35D5D0]/25 bg-[#35D5D0]/10 text-[#35D5D0]"
                                                        : "border-yellow-400/25 bg-yellow-400/10 text-yellow-300"
                                                    }`}
                                            >
                                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                                {category.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    title={category.isActive ? "Deactivate" : "Activate"}
                                                    disabled={actionLoading}
                                                    onClick={() => handleToggleStatus(category)}
                                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#294D61] bg-[#05161A]/50 text-[#8DBBD2] transition hover:border-[#35D5D0]/50 hover:text-[#35D5D0] disabled:opacity-50"
                                                >
                                                    {category.isActive ? (
                                                        <EyeOff size={16} />
                                                    ) : (
                                                        <Eye size={16} />
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    title="Edit category"
                                                    onClick={() => handleEdit(category)}
                                                    disabled={actionLoading}
                                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#294D61] bg-[#05161A]/50 text-[#35D5D0] transition hover:border-[#35D5D0]/50 hover:bg-[#0F969C]/10 disabled:opacity-50"
                                                >
                                                    <Edit3 size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    title="Delete category"
                                                    onClick={() => setDeleteCategory(category)}
                                                    disabled={actionLoading}
                                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-400/20 bg-red-400/[0.04] text-red-300 transition hover:border-red-400/50 hover:bg-red-400/10 disabled:opacity-50"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="border-t border-[#294D61]/40 px-5 py-4 text-xs text-[#6DA5C0]">
                    Showing {filteredCategories.length} of {categories.length} categories
                </div>
            </section>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
                    onClick={() => {
                        if (!actionLoading && !imageUploading) {
                            setModalOpen(false);
                        }
                    }}
                >
                    <div
                        className="max-h-[90dvh] w-full max-w-md min-w-0 overflow-y-auto overscroll-contain rounded-t-3xl border border-[#35D5D0]/15 bg-[#082A32] shadow-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:rounded-3xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="border-b border-[#294D61]/50 bg-gradient-to-r from-[#0B3B42] to-[#082A32] p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#35D5D0]">
                                        Category Management
                                    </p>

                                    <h2 className="text-xl font-bold text-[#F4FBFC]">
                                        {editingCategory ? "Edit Category" : "Create Category"}
                                    </h2>

                                    <p className="mt-1 text-sm text-[#8DBBD2]">
                                        {editingCategory
                                            ? "Update your category information."
                                            : "Add a new category to your marketplace."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    disabled={actionLoading || imageUploading}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8DBBD2] transition hover:bg-[#0C7075]/20 hover:text-white disabled:opacity-50"
                                >
                                    <X size={19} />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-5 p-5 sm:p-6">

                            {/* Name */}
                            <div className="w-full min-w-0">
                                <label className="mb-2 block text-xs font-semibold text-[#B8D1D8]">
                                    Category Name <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => {
                                        const name = e.target.value;

                                        setForm((prev) => ({
                                            ...prev,
                                            name,
                                            slug: editingCategory
                                                ? prev.slug
                                                : generateSlug(name),
                                        }));
                                    }}
                                    placeholder="e.g. Graphics & Design"
                                    disabled={actionLoading || imageUploading}
                                    className="block box-border h-12 w-full min-w-0 rounded-xl border border-[#294D61] bg-[#041E25]/80 px-4 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/50 focus:border-[#35D5D0]/70 focus:ring-4 focus:ring-[#35D5D0]/10"
                                />
                            </div>

                            {/* Slug */}
                            <div className="w-full min-w-0">
                                <label className="mb-2 block text-xs font-semibold text-[#B8D1D8]">
                                    Category Slug <span className="text-red-400">*</span>
                                </label>

                                <div className="relative">
                                    <Tag
                                        size={16}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
                                    />

                                    <input
                                        type="text"
                                        value={form.slug}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                slug: generateSlug(e.target.value),
                                            }))
                                        }
                                        placeholder="graphics-design"
                                        disabled={actionLoading || imageUploading}
                                        className="block box-border h-12 w-full min-w-0 rounded-xl border border-[#294D61] bg-[#041E25]/80 pl-11 pr-4 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/50 focus:border-[#35D5D0]/70 focus:ring-4 focus:ring-[#35D5D0]/10"
                                    />
                                </div>

                                <p className="mt-2 text-xs text-[#6DA5C0]">
                                    Used in category URLs.
                                </p>
                            </div>

                            {/* Description */}
                            <div className="w-full min-w-0">
                                <label className="mb-2 block text-xs font-semibold text-[#B8D1D8]">
                                    Description
                                </label>

                                <textarea
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            description: e.target.value,
                                        }))
                                    }
                                    rows={4}
                                    placeholder="Write a short category description..."
                                    disabled={actionLoading || imageUploading}
                                    className="block box-border w-full min-w-0 resize-y rounded-xl border border-[#294D61] bg-[#041E25]/80 px-4 py-3 text-sm leading-6 text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/50 focus:border-[#35D5D0]/70 focus:ring-4 focus:ring-[#35D5D0]/10"
                                />
                            </div>

                            {/* Cloudinary Image Upload */}
                            <div className="w-full min-w-0">
                                <label className="mb-2 block text-xs font-semibold text-[#B8D1D8]">
                                    Category Image
                                </label>

                                <div className="rounded-xl border border-dashed border-[#294D61] bg-[#041E25]/70 p-5 transition hover:border-[#35D5D0]/60">

                                    <input
                                        id="category-image"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/gif"
                                        onChange={handleImageUpload}
                                        disabled={imageUploading || actionLoading}
                                        className="hidden"
                                    />

                                    <label
                                        htmlFor="category-image"
                                        className={`flex flex-col items-center justify-center gap-3 text-center ${imageUploading || actionLoading
                                                ? "pointer-events-none opacity-60"
                                                : "cursor-pointer"
                                            }`}
                                    >
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#35D5D0]/20 bg-[#0F969C]/10">
                                            {imageUploading ? (
                                                <Loader2
                                                    size={23}
                                                    className="animate-spin text-[#35D5D0]"
                                                />
                                            ) : (
                                                <Upload
                                                    size={23}
                                                    className="text-[#35D5D0]"
                                                />
                                            )}
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-[#F4FBFC]">
                                                {imageUploading
                                                    ? "Uploading image to Cloudinary..."
                                                    : form.image
                                                        ? "Click to replace image"
                                                        : "Click to upload category image"}
                                            </p>

                                            <p className="mt-1 text-xs text-[#6DA5C0]">
                                                PNG, JPG, WEBP or GIF · Maximum 5MB
                                            </p>
                                        </div>
                                    </label>

                                    {/* Upload Progress */}
                                    {imageUploading && (
                                        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#294D61]">
                                            <div className="h-full w-1/2 animate-pulse rounded-full bg-[#35D5D0]" />
                                        </div>
                                    )}

                                    {/* Image Preview */}
                                    {form.image && !imageUploading && (
                                        <div className="mt-5 overflow-hidden rounded-xl border border-[#294D61]/60 bg-[#05161A]/60 p-3">
                                            <div className="mb-3 flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2
                                                        size={16}
                                                        className="text-[#35D5D0]"
                                                    />
                                                    <p className="text-xs font-semibold text-[#35D5D0]">
                                                        Image uploaded successfully
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={actionLoading}
                                                    onClick={() =>
                                                        setForm((prev) => ({
                                                            ...prev,
                                                            image: "",
                                                        }))
                                                    }
                                                    className="text-xs font-semibold text-red-300 transition hover:text-red-200 disabled:opacity-50"
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <img
                                                src={form.image}
                                                alt="Category preview"
                                                className="h-40 w-full rounded-lg object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = "none";
                                                }}
                                            />

                                            <p className="mt-3 break-all text-[10px] leading-5 text-[#6DA5C0]">
                                                {form.image}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Status */}
                            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#294D61]/60 bg-[#041E25]/60 p-4">
                                <div>
                                    <p className="text-sm font-semibold text-[#F4FBFC]">
                                        Category Status
                                    </p>

                                    <p className="mt-1 text-xs text-[#8DBBD2]">
                                        {form.isActive
                                            ? "Visible to marketplace users."
                                            : "Hidden from active category listings."}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={form.isActive}
                                    disabled={actionLoading || imageUploading}
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            isActive: !prev.isActive,
                                        }))
                                    }
                                    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${form.isActive ? "bg-[#0F969C]" : "bg-[#294D61]"
                                        }`}
                                >
                                    <span
                                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${form.isActive ? "left-6" : "left-1"
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* Buttons */}
                            <div className="flex flex-col-reverse gap-3 border-t border-[#294D61]/50 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    disabled={actionLoading || imageUploading}
                                    className="rounded-xl border border-[#294D61] px-5 py-3 text-sm font-semibold text-[#B8D1D8] transition hover:bg-[#05161A] hover:text-white disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={actionLoading || imageUploading}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F969C] to-[#35D5D0] px-6 py-3 text-sm font-bold text-[#05161A] shadow-lg shadow-[#35D5D0]/10 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {actionLoading || imageUploading ? (
                                        <Loader2 size={17} className="animate-spin" />
                                    ) : (
                                        <Check size={17} />
                                    )}

                                    {imageUploading
                                        ? "Uploading Image..."
                                        : actionLoading
                                            ? "Saving..."
                                            : editingCategory
                                                ? "Save Changes"
                                                : "Create Category"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {deleteCategory && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
                    onClick={() => {
                        if (!actionLoading) setDeleteCategory(null);
                    }}
                >
                    <div
                        className="w-full max-w-md overflow-hidden rounded-3xl border border-red-400/20 bg-[#082A32] shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/10">
                                <AlertTriangle size={23} className="text-red-300" />
                            </div>

                            <h2 className="text-xl font-bold text-[#F4FBFC]">
                                Delete Category?
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-[#8DBBD2]">
                                Are you sure you want to delete{" "}
                                <span className="font-semibold text-[#F4FBFC]">
                                    {deleteCategory.name}
                                </span>
                                ? This action cannot be undone.
                            </p>

                            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setDeleteCategory(null)}
                                    disabled={actionLoading}
                                    className="rounded-xl border border-[#294D61] px-5 py-3 text-sm font-semibold text-[#B8D1D8] transition hover:bg-[#05161A] disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={actionLoading}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 px-5 py-3 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50"
                                >
                                    {actionLoading ? (
                                        <Loader2 size={17} className="animate-spin" />
                                    ) : (
                                        <Trash2 size={17} />
                                    )}
                                    Confirm Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}