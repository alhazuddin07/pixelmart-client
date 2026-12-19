
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  Plus,
  X,
  CheckCircle2,
  FileArchive,
  Loader2,
  Image as ImageIcon,
  Save,
} from "lucide-react";
import { toast } from "@/components/ui/toast";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const CLOUD_NAME = "rmzdnofn";
const UPLOAD_PRESET = "pixelmart_unsigned";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DIGITAL_FILE_SIZE = 50 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

interface ICategory {
  _id: string;
  name: string;
}

interface IUploadedImage {
  url: string;
  name: string;
}

interface IDigitalFile {
  storageKey: string;
  originalName: string;
  mimeType: string;
  size: number;
}

interface IProduct {
  _id: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailImage: string;
  previewImages: string[];
  digitalFile: IDigitalFile;
  regularPrice: number;
  discountPrice?: number;
  tags: string[];
  fileType: string;
  fileSize: number;
  status: string;
}

interface IApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: string[];
}

interface ICloudinaryResponse {
  secure_url: string;
}

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const productId = params.id;

  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const previewInputRef = useRef<HTMLInputElement>(null);
  const digitalFileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingDigitalFile, setUploadingDigitalFile] =
    useState(false);

  const [categories, setCategories] = useState<ICategory[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    categoryId: "",
    shortDescription: "",
    fullDescription: "",
    regularPrice: "",
    discountPrice: "",
    fileType: "",
  });

  const [thumbnailImage, setThumbnailImage] =
    useState<IUploadedImage | null>(null);

  const [previewImages, setPreviewImages] = useState<
    IUploadedImage[]
  >([]);

  const [digitalFile, setDigitalFile] =
    useState<IDigitalFile | null>(null);

  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  // Load Product and Categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [productResponse, categoryResponse] =
          await Promise.all([
            fetch(`${API_URL}/products/${productId}`, {
              credentials: "include",
            }),
            fetch(`${API_URL}/categories/active`, {
              credentials: "include",
            }),
          ]);

        const productResult: IApiResponse<IProduct> =
          await productResponse.json();

        const categoryResult: IApiResponse<ICategory[]> =
          await categoryResponse.json();

        if (!productResponse.ok || !productResult.success) {
          throw new Error(
            productResult.message || "Failed to load product."
          );
        }

        if (!categoryResponse.ok || !categoryResult.success) {
          throw new Error(
            categoryResult.message || "Failed to load categories."
          );
        }

        const product = productResult.data;

        setCategories(categoryResult.data);

        setFormData({
          name: product.name || "",
          categoryId: product.categoryId || "",
          shortDescription: product.shortDescription || "",
          fullDescription: product.fullDescription || "",
          regularPrice: String(product.regularPrice ?? ""),
          discountPrice:
            product.discountPrice !== undefined
              ? String(product.discountPrice)
              : "",
          fileType: product.fileType || "",
        });

        setThumbnailImage({
          url: product.thumbnailImage,
          name: "Current thumbnail",
        });

        setPreviewImages(
          (product.previewImages || []).map((url, index) => ({
            url,
            name: `Preview image ${index + 1}`,
          }))
        );

        setDigitalFile(product.digitalFile || null);
        setTags(product.tags || []);
      } catch (error) {
        console.error("Edit product loading error:", error);

        toast.add({
          title: "Error",
          description:
            error instanceof Error
              ? error.message
              : "Failed to load product.",
        });
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchData();
    }
  }, [productId]);

  // Handle Text Inputs
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Upload Image to Cloudinary
  const uploadImage = async (file: File): Promise<string> => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error("Only PNG, JPG and WEBP images are allowed.");
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error("Image size must be less than 5 MB.");
    }

    const uploadData = new FormData();

    uploadData.append("file", file);
    uploadData.append("upload_preset", UPLOAD_PRESET);
    uploadData.append("folder", "pixelmart/products");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const result: ICloudinaryResponse & {
      error?: { message: string };
    } = await response.json();

    if (!response.ok || !result.secure_url) {
      throw new Error(
        result.error?.message || "Image upload failed."
      );
    }

    return result.secure_url;
  };

  // Thumbnail Upload
  const handleThumbnailChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      setUploadingImage(true);

      const url = await uploadImage(file);

      setThumbnailImage({
        url,
        name: file.name,
      });

      toast.add({
        title: "Success",
        description: "Thumbnail uploaded successfully.",
      });
    } catch (error) {
      toast.add({
        title: "Upload failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to upload thumbnail.",
      });
    } finally {
      setUploadingImage(false);

      if (thumbnailInputRef.current) {
        thumbnailInputRef.current.value = "";
      }
    }
  };

  // Preview Images Upload
  const handlePreviewImagesChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    try {
      setUploadingImage(true);

      const uploadedImages: IUploadedImage[] = [];

      for (const file of files) {
        const url = await uploadImage(file);

        uploadedImages.push({
          url,
          name: file.name,
        });
      }

      setPreviewImages((prev) => [
        ...prev,
        ...uploadedImages,
      ]);

      toast.add({
        title: "Success",
        description: "Preview images uploaded successfully.",
      });
    } catch (error) {
      toast.add({
        title: "Upload failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to upload preview images.",
      });
    } finally {
      setUploadingImage(false);

      if (previewInputRef.current) {
        previewInputRef.current.value = "";
      }
    }
  };

  // Remove Preview Image
  const removePreviewImage = (index: number) => {
    setPreviewImages((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Upload Digital File to Backend
  const handleDigitalFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > MAX_DIGITAL_FILE_SIZE) {
      toast.add({
        title: "File too large",
        description: "Digital file must be less than 50 MB.",
      });

      e.target.value = "";
      return;
    }

    try {
      setUploadingDigitalFile(true);

      const uploadData = new FormData();
      uploadData.append("digitalFile", file);

      const response = await fetch(
        `${API_URL}/products/upload-digital-file`,
        {
          method: "POST",
          credentials: "include",
          body: uploadData,
        }
      );

      const result: IApiResponse<IDigitalFile> =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Digital file upload failed."
        );
      }

      setDigitalFile(result.data);

      const extension =
        file.name.split(".").pop()?.toUpperCase() || "";

      setFormData((prev) => ({
        ...prev,
        fileType: extension,
      }));

      toast.add({
        title: "Success",
        description: "Digital file uploaded successfully.",
      });
    } catch (error) {
      toast.add({
        title: "Upload failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to upload digital file.",
      });
    } finally {
      setUploadingDigitalFile(false);

      if (digitalFileInputRef.current) {
        digitalFileInputRef.current.value = "";
      }
    }
  };

  // Add Tag
  const handleAddTag = () => {
    const newTag = tagInput.trim().toLowerCase();

    if (!newTag) return;

    if (tags.includes(newTag)) {
      setTagInput("");
      return;
    }

    setTags((prev) => [...prev, newTag]);
    setTagInput("");
  };

  // Remove Tag
  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((item) => item !== tag));
  };

  // Update Product
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.add({
        title: "Validation error",
        description: "Product name is required.",
      });
      return;
    }

    if (!formData.categoryId) {
      toast.add({
        title: "Validation error",
        description: "Please select a category.",
      });
      return;
    }

    if (!formData.shortDescription.trim()) {
      toast.add({
        title: "Validation error",
        description: "Short description is required.",
      });
      return;
    }

    if (!formData.fullDescription.trim()) {
      toast.add({
        title: "Validation error",
        description: "Full description is required.",
      });
      return;
    }

    if (!thumbnailImage) {
      toast.add({
        title: "Validation error",
        description: "Please upload a thumbnail image.",
      });
      return;
    }

    if (!digitalFile) {
      toast.add({
        title: "Validation error",
        description: "Please upload a digital product file.",
      });
      return;
    }

    const regularPrice = Number(formData.regularPrice);

    if (
      !formData.regularPrice ||
      !Number.isFinite(regularPrice) ||
      regularPrice <= 0
    ) {
      toast.add({
        title: "Validation error",
        description: "Enter a valid regular price.",
      });
      return;
    }

    const discountPrice = formData.discountPrice.trim()
      ? Number(formData.discountPrice)
      : null;

    if (
      discountPrice !== null &&
      (!Number.isFinite(discountPrice) ||
        discountPrice <= 0 ||
        discountPrice >= regularPrice)
    ) {
      toast.add({
        title: "Validation error",
        description:
          "Discount price must be greater than 0 and less than regular price.",
      });
      return;
    }

    if (uploadingImage || uploadingDigitalFile) {
      toast.add({
        title: "Please wait",
        description: "File uploads are still in progress.",
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      categoryId: formData.categoryId,
      shortDescription: formData.shortDescription.trim(),
      fullDescription: formData.fullDescription.trim(),
      thumbnailImage: thumbnailImage.url,
      previewImages: previewImages.map((image) => image.url),
      digitalFile,
      regularPrice,
      discountPrice,
      tags,
      fileType: formData.fileType.trim(),
      fileSize: digitalFile.size,
    };

    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/products/${productId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result: IApiResponse<IProduct> =
        await response.json();

      if (!response.ok || !result.success) {
        const errorMessage = result.errors?.length
          ? result.errors.join(", ")
          : result.message || "Failed to update product.";

        throw new Error(errorMessage);
      }

      toast.add({
        title: "Product updated",
        description:
          "Your product has been updated and submitted for admin approval.",
      });

      router.push("/dashboard/seller/products");
      router.refresh();
    } catch (error) {
      console.error("Update product error:", error);

      toast.add({
        title: "Update failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#35D5D0]" />
      </div>
    );
  }

  if (!thumbnailImage && !digitalFile && !formData.name) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#294D61] bg-[#072E33] p-8 text-center">
        <h2 className="text-xl font-semibold text-[#F4FBFC]">
          Product could not be loaded
        </h2>

        <p className="mt-2 text-sm text-[#9CB8C0]">
          Please check the product or try again.
        </p>

        <Link
          href="/dashboard/seller/products"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0F969C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
        >
          <ArrowLeft size={16} />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/seller/products"
            className="mb-3 inline-flex items-center gap-2 text-sm text-[#9CB8C0] transition hover:text-[#35D5D0]"
          >
            <ArrowLeft size={16} />
            Back to My Products
          </Link>

          <h1 className="text-2xl font-bold text-[#F4FBFC] md:text-3xl">
            Edit Product
          </h1>

          <p className="mt-2 text-sm text-[#9CB8C0]">
            Update your product information and submit it for approval.
          </p>
        </div>

        <div className="rounded-lg border border-[#294D61] bg-[#072E33] px-4 py-2">
          <span className="text-xs text-[#9CB8C0]">
            After update
          </span>
          <p className="mt-1 text-sm font-semibold text-[#35D5D0]">
            Pending Approval
          </p>
        </div>
      </div>

      {/* Approval Notice */}
      <div className="rounded-xl border border-[#0F7075] bg-[#0C7075]/20 p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2
            size={20}
            className="mt-0.5 shrink-0 text-[#35D5D0]"
          />

          <div>
            <p className="text-sm font-semibold text-[#F4FBFC]">
              Important: Product approval
            </p>

            <p className="mt-1 text-sm leading-6 text-[#B6D1D5]">
              Updating your product will change its status to
              Pending. An admin must approve it again before it
              becomes publicly available.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F4FBFC]">
              Basic Information
            </h2>
            <p className="mt-1 text-sm text-[#9CB8C0]">
              Update the main details of your product.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-[#DCEBED]"
              >
                Product Name *
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter product name"
                className="w-full rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6F929A] focus:border-[#35D5D0]"
              />
            </div>

            <div>
              <label
                htmlFor="categoryId"
                className="mb-2 block text-sm font-medium text-[#DCEBED]"
              >
                Category *
              </label>

              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition focus:border-[#35D5D0]"
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category._id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="shortDescription"
                className="mb-2 block text-sm font-medium text-[#DCEBED]"
              >
                Short Description *
              </label>

              <textarea
                id="shortDescription"
                name="shortDescription"
                rows={3}
                value={formData.shortDescription}
                onChange={handleChange}
                placeholder="Write a short description"
                className="w-full resize-y rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6F929A] focus:border-[#35D5D0]"
              />
            </div>

            <div>
              <label
                htmlFor="fullDescription"
                className="mb-2 block text-sm font-medium text-[#DCEBED]"
              >
                Full Description *
              </label>

              <textarea
                id="fullDescription"
                name="fullDescription"
                rows={7}
                value={formData.fullDescription}
                onChange={handleChange}
                placeholder="Describe your product in detail"
                className="w-full resize-y rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm leading-6 text-[#F4FBFC] outline-none transition placeholder:text-[#6F929A] focus:border-[#35D5D0]"
              />
            </div>
          </div>
        </section>

        {/* Product Images */}
        <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F4FBFC]">
              Product Images
            </h2>

            <p className="mt-1 text-sm text-[#9CB8C0]">
              Replace your thumbnail or update preview images.
            </p>
          </div>

          {/* Thumbnail */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#DCEBED]">
              Thumbnail Image *
            </label>

            <div className="rounded-xl border border-dashed border-[#3C6872] bg-[#05161A] p-4">
              {thumbnailImage && (
                <div className="mb-4 flex flex-wrap items-center gap-4">
                  <img
                    src={thumbnailImage.url}
                    alt="Product thumbnail"
                    className="h-28 w-40 rounded-lg border border-[#294D61] object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#F4FBFC]">
                      {thumbnailImage.name}
                    </p>

                    <p className="mt-1 text-xs text-[#9CB8C0]">
                      Current thumbnail
                    </p>
                  </div>
                </div>
              )}

              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleThumbnailChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() =>
                  thumbnailInputRef.current?.click()
                }
                disabled={uploadingImage}
                className="inline-flex items-center gap-2 rounded-lg border border-[#0F969C] px-4 py-2.5 text-sm font-medium text-[#35D5D0] transition hover:bg-[#0F969C]/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploadingImage ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Upload size={16} />
                )}
                Replace Thumbnail
              </button>

              <p className="mt-2 text-xs text-[#7899A1]">
                PNG, JPG or WEBP. Maximum size 5 MB.
              </p>
            </div>
          </div>

          {/* Preview Images */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-[#DCEBED]">
              Preview Images
            </label>

            {previewImages.length > 0 && (
              <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {previewImages.map((image, index) => (
                  <div
                    key={`${image.url}-${index}`}
                    className="group relative overflow-hidden rounded-xl border border-[#294D61]"
                  >
                    <img
                      src={image.url}
                      alt={`Preview ${index + 1}`}
                      className="h-32 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removePreviewImage(index)}
                      className="absolute right-2 top-2 rounded-full bg-[#05161A]/90 p-1.5 text-white transition hover:bg-red-500"
                      aria-label="Remove preview image"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-dashed border-[#3C6872] bg-[#05161A] p-4">
              <input
                ref={previewInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handlePreviewImagesChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => previewInputRef.current?.click()}
                disabled={uploadingImage}
                className="inline-flex items-center gap-2 rounded-lg border border-[#0F969C] px-4 py-2.5 text-sm font-medium text-[#35D5D0] transition hover:bg-[#0F969C]/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={16} />
                Add Preview Images
              </button>

              <p className="mt-2 text-xs text-[#7899A1]">
                You can add multiple images. Each image must be
                less than 5 MB.
              </p>
            </div>
          </div>
        </section>

        {/* Digital Product File */}
        <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F4FBFC]">
              Digital Product File
            </h2>

            <p className="mt-1 text-sm text-[#9CB8C0]">
              Your existing private file will remain unchanged
              unless you upload a replacement.
            </p>
          </div>

          <div className="rounded-xl border border-[#294D61] bg-[#05161A] p-4">
            {digitalFile && (
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-[#0F969C]/15 p-3 text-[#35D5D0]">
                  <FileArchive size={25} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-medium text-[#F4FBFC]">
                    {digitalFile.originalName}
                  </p>

                  <p className="mt-1 text-xs text-[#9CB8C0]">
                    {(digitalFile.size / (1024 * 1024)).toFixed(2)}{" "}
                    MB · {digitalFile.mimeType}
                  </p>

                  <p className="mt-1 text-xs text-[#35D5D0]">
                    <CheckCircle2
                      size={12}
                      className="mr-1 inline"
                    />
                    File available
                  </p>
                </div>
              </div>
            )}

            <input
              ref={digitalFileInputRef}
              type="file"
              onChange={handleDigitalFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => digitalFileInputRef.current?.click()}
              disabled={uploadingDigitalFile}
              className="inline-flex items-center gap-2 rounded-lg border border-[#0F969C] px-4 py-2.5 text-sm font-medium text-[#35D5D0] transition hover:bg-[#0F969C]/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadingDigitalFile ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Upload size={16} />
              )}

              {uploadingDigitalFile
                ? "Uploading..."
                : "Replace Digital File"}
            </button>

            <p className="mt-2 text-xs text-[#7899A1]">
              Maximum file size 50 MB. Leave unchanged to keep
              the existing file.
            </p>
          </div>
        </section>

        {/* Pricing */}
        <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F4FBFC]">
              Pricing
            </h2>

            <p className="mt-1 text-sm text-[#9CB8C0]">
              Set your product price in USD.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="regularPrice"
                className="mb-2 block text-sm font-medium text-[#DCEBED]"
              >
                Regular Price (USD) *
              </label>

              <input
                id="regularPrice"
                name="regularPrice"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.regularPrice}
                onChange={handleChange}
                placeholder="20.00"
                className="w-full rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6F929A] focus:border-[#35D5D0]"
              />
            </div>

            <div>
              <label
                htmlFor="discountPrice"
                className="mb-2 block text-sm font-medium text-[#DCEBED]"
              >
                Discount Price (USD)
              </label>

              <input
                id="discountPrice"
                name="discountPrice"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.discountPrice}
                onChange={handleChange}
                placeholder="Optional"
                className="w-full rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6F929A] focus:border-[#35D5D0]"
              />

              <p className="mt-2 text-xs text-[#7899A1]">
                Leave empty to remove the existing discount.
              </p>
            </div>
          </div>
        </section>

        {/* Additional Information */}
        <section className="rounded-2xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F4FBFC]">
              Additional Information
            </h2>

            <p className="mt-1 text-sm text-[#9CB8C0]">
              Update product tags and file information.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#DCEBED]">
                Product Tags
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Enter a tag"
                  className="min-w-0 flex-1 rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6F929A] focus:border-[#35D5D0]"
                />

                <button
                  type="button"
                  onClick={handleAddTag}
                  className="rounded-xl bg-[#0F969C] px-4 text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
                >
                  <Plus size={18} />
                </button>
              </div>

              {tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-2 rounded-full border border-[#0F7075] bg-[#0F969C]/15 px-3 py-1.5 text-xs text-[#35D5D0]"
                    >
                      {tag}

                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove ${tag}`}
                        className="transition hover:text-white"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="fileType"
                className="mb-2 block text-sm font-medium text-[#DCEBED]"
              >
                File Type *
              </label>

              <input
                id="fileType"
                name="fileType"
                type="text"
                value={formData.fileType}
                onChange={handleChange}
                placeholder="Example: PDF, ZIP, PNG"
                className="w-full rounded-xl border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6F929A] focus:border-[#35D5D0]"
              />
            </div>
          </div>
        </section>

        {/* Submit Buttons */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/seller/products"
            className="inline-flex items-center justify-center rounded-xl border border-[#294D61] px-6 py-3 text-sm font-semibold text-[#B6D1D5] transition hover:bg-[#072E33] hover:text-white"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              saving ||
              uploadingImage ||
              uploadingDigitalFile
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F969C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Updating Product...
              </>
            ) : (
              <>
                <Save size={17} />
                Update Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}