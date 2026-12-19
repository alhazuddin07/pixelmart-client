
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Upload,
    Plus,
    X,
    CheckCircle2,
    FileArchive,
    Loader2,
} from "lucide-react";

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

interface ICloudinaryResponse {
    secure_url: string;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api/v1";

const CLOUDINARY_CLOUD_NAME = "rmzdnofn";
const CLOUDINARY_UPLOAD_PRESET = "pixelmart_unsigned";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DIGITAL_FILE_SIZE = 50 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/png",
    "image/jpeg",
    "image/webp",
];

export default function AddProductPage() {
    const router = useRouter();

    const [categories, setCategories] = useState<ICategory[]>([]);
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState("");

    const [thumbnailImage, setThumbnailImage] =
        useState<IUploadedImage | null>(null);

    const [previewImages, setPreviewImages] =
        useState<IUploadedImage[]>([]);

    const [digitalFile, setDigitalFile] =
        useState<IDigitalFile | null>(null);

    const [thumbnailUploading, setThumbnailUploading] = useState(false);
    const [previewUploading, setPreviewUploading] = useState(false);
    const [digitalFileUploading, setDigitalFileUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [uploadError, setUploadError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        categoryId: "",
        shortDescription: "",
        fullDescription: "",
        regularPrice: "",
        discountPrice: "",
        fileType: "",
    });

    // Fetch active categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/categories/active`
                );

                const result = await response.json();

                if (result.success) {
                    setCategories(result.data);
                }
            } catch (error) {
                console.error("Failed to load categories:", error);
            }
        };

        fetchCategories();
    }, []);

    // Form input handler
    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    // Upload image to Cloudinary
    const uploadImageToCloudinary = async (
        file: File
    ): Promise<IUploadedImage> => {
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            throw new Error(
                `${file.name}: Only PNG, JPG and WEBP images are allowed.`
            );
        }

        if (file.size > MAX_IMAGE_SIZE) {
            throw new Error(
                `${file.name}: Image size must be less than 5 MB.`
            );
        }

        const uploadData = new FormData();

        uploadData.append("file", file);
        uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
        uploadData.append("folder", "pixelmart/products");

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
                result.error?.message || `Failed to upload ${file.name}.`
            );
        }

        const cloudinaryResult = result as ICloudinaryResponse;

        if (!cloudinaryResult.secure_url) {
            throw new Error("Cloudinary did not return an image URL.");
        }

        return {
            url: cloudinaryResult.secure_url,
            name: file.name,
        };
    };

    // Thumbnail upload
    const handleThumbnailChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        e.target.value = "";

        if (!file) return;

        setUploadError("");
        setThumbnailUploading(true);

        try {
            const uploadedImage = await uploadImageToCloudinary(file);

            setThumbnailImage(uploadedImage);
        } catch (error) {
            setUploadError(
                error instanceof Error
                    ? error.message
                    : "Thumbnail upload failed."
            );
        } finally {
            setThumbnailUploading(false);
        }
    };

    // Preview images upload
    const handlePreviewChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const files = Array.from(e.target.files || []);

        e.target.value = "";

        if (files.length === 0) return;

        setUploadError("");
        setPreviewUploading(true);

        try {
            const uploadedImages: IUploadedImage[] = [];

            for (const file of files) {
                const uploadedImage = await uploadImageToCloudinary(file);
                uploadedImages.push(uploadedImage);
            }

            setPreviewImages((prev) => [...prev, ...uploadedImages]);
        } catch (error) {
            setUploadError(
                error instanceof Error
                    ? error.message
                    : "Preview image upload failed."
            );
        } finally {
            setPreviewUploading(false);
        }
    };

    // Upload Digital File to Backend
    const handleDigitalFileChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        e.target.value = "";

        if (!file) return;

        setUploadError("");
        setSubmitError("");
        setDigitalFile(null);

        if (file.size === 0) {
            setUploadError("Selected file is empty.");
            return;
        }

        if (file.size > MAX_DIGITAL_FILE_SIZE) {
            setUploadError("Digital file size must not exceed 50 MB.");
            return;
        }

        const extension = file.name.split(".").pop() || "";

        setFormData((prev) => ({
            ...prev,
            fileType: extension.toUpperCase(),
        }));

        setDigitalFileUploading(true);

        try {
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

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Digital file upload failed."
                );
            }

            setDigitalFile(result.data);
        } catch (error) {
            setUploadError(
                error instanceof Error
                    ? error.message
                    : "Digital file upload failed."
            );
        } finally {
            setDigitalFileUploading(false);
        }
    };

    // Remove thumbnail
    const removeThumbnail = () => {
        setThumbnailImage(null);
    };

    // Remove preview image
    const removePreviewImage = (index: number) => {
        setPreviewImages((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // Remove digital file
    const removeDigitalFile = () => {
        setDigitalFile(null);

        setFormData((prev) => ({
            ...prev,
            fileType: "",
        }));
    };

    // Add tag
    const addTag = () => {
        const value = tagInput.trim();

        if (value && !tags.includes(value)) {
            setTags((prev) => [...prev, value]);
            setTagInput("");
        }
    };

    // Remove tag
    const removeTag = (tag: string) => {
        setTags((prev) => prev.filter((item) => item !== tag));
    };

    // Format file size
    const formatFileSize = (size: number) => {
        if (size < 1024 * 1024) {
            return `${(size / 1024).toFixed(2)} KB`;
        }

        return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    };

    // Create Product
    const handleSubmit = async () => {
        setSubmitError("");
        setSuccessMessage("");

        if (!formData.name.trim()) {
            setSubmitError("Product name is required.");
            return;
        }

        if (!formData.categoryId) {
            setSubmitError("Please select a category.");
            return;
        }

        if (!formData.shortDescription.trim()) {
            setSubmitError("Short description is required.");
            return;
        }

        if (!formData.fullDescription.trim()) {
            setSubmitError("Full description is required.");
            return;
        }

        if (!thumbnailImage) {
            setSubmitError("Please upload a thumbnail image.");
            return;
        }

        if (!digitalFile) {
            setSubmitError("Please upload your digital product file.");
            return;
        }

        if (!formData.regularPrice || Number(formData.regularPrice) <= 0) {
            setSubmitError("Please enter a valid regular price.");
            return;
        }

        if (
            formData.discountPrice &&
            (
                Number(formData.discountPrice) <= 0 ||
                Number(formData.discountPrice) >= Number(formData.regularPrice)
            )
        ) {
            setSubmitError(
                "Discount price must be less than regular price."
            );
            return;
        }

        if (
            thumbnailUploading ||
            previewUploading ||
            digitalFileUploading
        ) {
            setSubmitError("Please wait until all uploads are completed.");
            return;
        }

        const productData = {
            name: formData.name.trim(),
            categoryId: formData.categoryId,
            shortDescription: formData.shortDescription.trim(),
            fullDescription: formData.fullDescription.trim(),
            thumbnailImage: thumbnailImage.url,
            previewImages: previewImages.map((image) => image.url),
            digitalFile,
            regularPrice: Number(formData.regularPrice),
            ...(formData.discountPrice
                ? { discountPrice: Number(formData.discountPrice) }
                : {}),
            tags,
            fileType: formData.fileType.trim(),
            fileSize: digitalFile.size,
        };

        setSubmitting(true);

        try {
            const response = await fetch(`${API_URL}/products`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(productData),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                const validationErrors = result.errors;

                throw new Error(
                    Array.isArray(validationErrors)
                        ? validationErrors.join(" ")
                        : result.message || "Failed to create product."
                );
            }

            setSuccessMessage(
                "Product submitted successfully! It is now pending admin approval."
            );

            setTimeout(() => {
                router.push("/dashboard/seller/products");
                router.refresh();
            }, 1500);
        } catch (error) {
            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Failed to create product."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const inputClass =
        "w-full rounded-lg border border-[#294D61] bg-[#05161A] px-4 py-3 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/60 focus:border-[#35D5D0]";

    const labelClass =
        "mb-2 block text-sm font-medium text-[#F4FBFC]";

    const isUploading =
        thumbnailUploading ||
        previewUploading ||
        digitalFileUploading;

    return (
        <div className="mx-auto max-w-5xl space-y-7">

            {/* Header */}
            <div>
                <Link
                    href="/dashboard/seller/products"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-[#6DA5C0] transition hover:text-[#35D5D0]"
                >
                    <ArrowLeft size={16} />
                    Back to Products
                </Link>

                <h1 className="text-2xl font-bold text-[#F4FBFC]">
                    Add New Product
                </h1>

                <p className="mt-2 text-sm text-[#6DA5C0]">
                    Add your digital product to the PixelMart marketplace.
                </p>
            </div>

            {/* Basic Information */}
            <section className="space-y-5 rounded-xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">

                <div>
                    <h2 className="text-lg font-semibold text-[#F4FBFC]">
                        Basic Information
                    </h2>

                    <p className="mt-1 text-sm text-[#6DA5C0]">
                        Provide essential details about your product.
                    </p>
                </div>

                <div>
                    <label className={labelClass}>
                        Product Name *
                    </label>

                    <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter product name"
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Category *
                    </label>

                    <select
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleChange}
                        className={inputClass}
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

                    {categories.length === 0 && (
                        <p className="mt-2 text-xs text-[#6DA5C0]">
                            No active categories found.
                        </p>
                    )}
                </div>

                <div>
                    <label className={labelClass}>
                        Short Description *
                    </label>

                    <textarea
                        name="shortDescription"
                        value={formData.shortDescription}
                        onChange={handleChange}
                        rows={2}
                        placeholder="Write a short product description"
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>
                        Full Description *
                    </label>

                    <textarea
                        name="fullDescription"
                        value={formData.fullDescription}
                        onChange={handleChange}
                        rows={6}
                        placeholder="Describe your product in detail..."
                        className={inputClass}
                    />
                </div>
            </section>

            {/* Product Images */}
            <section className="space-y-5 rounded-xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">

                <div>
                    <h2 className="text-lg font-semibold text-[#F4FBFC]">
                        Product Images
                    </h2>

                    <p className="mt-1 text-sm text-[#6DA5C0]">
                        Upload your thumbnail and preview images.
                    </p>
                </div>

                {uploadError && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {uploadError}
                    </div>
                )}

                {/* Thumbnail */}
                <div>
                    <label className={labelClass}>
                        Thumbnail Image *
                    </label>

                    {thumbnailImage ? (
                        <div className="overflow-hidden rounded-lg border border-[#294D61] bg-[#05161A]">

                            <img
                                src={thumbnailImage.url}
                                alt="Product thumbnail"
                                className="h-56 w-full object-contain"
                            />

                            <div className="flex items-center justify-between gap-3 border-t border-[#294D61] p-4">

                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 text-sm font-medium text-[#35D5D0]">
                                        <CheckCircle2 size={16} />
                                        Uploaded to Cloudinary
                                    </div>

                                    <p className="mt-1 truncate text-xs text-[#6DA5C0]">
                                        {thumbnailImage.name}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={removeThumbnail}
                                    className="shrink-0 rounded-lg border border-red-500/30 p-2 text-red-400 transition hover:bg-red-500/10"
                                    aria-label="Remove thumbnail"
                                >
                                    <X size={17} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#0F969C] bg-[#05161A] p-8 text-center transition hover:bg-[#0C7075]/20">

                            {thumbnailUploading ? (
                                <>
                                    <Loader2
                                        size={30}
                                        className="mb-3 animate-spin text-[#35D5D0]"
                                    />

                                    <span className="text-sm text-[#35D5D0]">
                                        Uploading thumbnail...
                                    </span>
                                </>
                            ) : (
                                <>
                                    <Upload
                                        size={28}
                                        className="mb-3 text-[#35D5D0]"
                                    />

                                    <span className="text-sm text-[#F4FBFC]">
                                        Click to upload thumbnail
                                    </span>

                                    <span className="mt-1 text-xs text-[#6DA5C0]">
                                        PNG, JPG or WEBP • Maximum 5 MB
                                    </span>
                                </>
                            )}

                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handleThumbnailChange}
                                disabled={thumbnailUploading}
                                className="hidden"
                            />
                        </label>
                    )}
                </div>

                {/* Preview Images */}
                <div>
                    <label className={labelClass}>
                        Preview Images
                    </label>

                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#294D61] bg-[#05161A] p-7 text-center transition hover:border-[#35D5D0] hover:bg-[#0C7075]/20">

                        {previewUploading ? (
                            <>
                                <Loader2
                                    size={28}
                                    className="mb-2 animate-spin text-[#35D5D0]"
                                />

                                <span className="text-sm text-[#35D5D0]">
                                    Uploading preview images...
                                </span>
                            </>
                        ) : (
                            <>
                                <Plus
                                    size={25}
                                    className="mb-2 text-[#35D5D0]"
                                />

                                <span className="text-sm text-[#F4FBFC]">
                                    Upload preview images
                                </span>

                                <span className="mt-1 text-xs text-[#6DA5C0]">
                                    PNG, JPG or WEBP • Maximum 5 MB each
                                </span>

                                <span className="mt-1 text-xs text-[#6DA5C0]">
                                    {previewImages.length} image(s) uploaded
                                </span>
                            </>
                        )}

                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            multiple
                            onChange={handlePreviewChange}
                            disabled={previewUploading}
                            className="hidden"
                        />
                    </label>

                    {previewImages.length > 0 && (
                        <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">

                            {previewImages.map((image, index) => (
                                <div
                                    key={`${image.url}-${index}`}
                                    className="overflow-hidden rounded-lg border border-[#294D61] bg-[#05161A]"
                                >
                                    <img
                                        src={image.url}
                                        alt={`Preview ${index + 1}`}
                                        className="h-36 w-full object-cover"
                                    />

                                    <div className="flex items-center justify-between gap-2 p-3">

                                        <p className="truncate text-xs text-[#6DA5C0]">
                                            {image.name}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => removePreviewImage(index)}
                                            className="shrink-0 text-red-400 transition hover:text-red-300"
                                            aria-label={`Remove ${image.name}`}
                                        >
                                            <X size={17} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Digital Product File */}
            <section className="space-y-5 rounded-xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">

                <div>
                    <h2 className="text-lg font-semibold text-[#F4FBFC]">
                        Digital Product File
                    </h2>

                    <p className="mt-1 text-sm text-[#6DA5C0]">
                        Upload the actual file customers will receive.
                    </p>
                </div>

                <div>
                    <label className={labelClass}>
                        Digital File *
                    </label>

                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#0F969C] bg-[#05161A] p-8 text-center transition hover:bg-[#0C7075]/20">

                        {digitalFileUploading ? (
                            <>
                                <Loader2
                                    size={30}
                                    className="mb-3 animate-spin text-[#35D5D0]"
                                />

                                <span className="text-sm text-[#35D5D0]">
                                    Uploading private digital file...
                                </span>
                            </>
                        ) : digitalFile ? (
                            <>
                                <CheckCircle2
                                    size={30}
                                    className="mb-3 text-[#35D5D0]"
                                />

                                <span className="text-sm font-semibold text-[#35D5D0]">
                                    Digital file uploaded privately
                                </span>

                                <span className="mt-2 max-w-full break-all text-xs text-[#6DA5C0]">
                                    {digitalFile.originalName}
                                </span>

                                <span className="mt-1 text-xs text-[#6DA5C0]">
                                    {formatFileSize(digitalFile.size)}
                                </span>

                                <span className="mt-3 text-xs text-[#35D5D0]">
                                    Click to change file
                                </span>
                            </>
                        ) : (
                            <>
                                <FileArchive
                                    size={30}
                                    className="mb-3 text-[#35D5D0]"
                                />

                                <span className="text-sm text-[#F4FBFC]">
                                    Click to upload digital file
                                </span>

                                <span className="mt-1 text-xs text-[#6DA5C0]">
                                    Private storage • Maximum 50 MB
                                </span>
                            </>
                        )}

                        <input
                            type="file"
                            onChange={handleDigitalFileChange}
                            disabled={digitalFileUploading}
                            className="hidden"
                        />
                    </label>

                    {digitalFile && !digitalFileUploading && (
                        <button
                            type="button"
                            onClick={removeDigitalFile}
                            className="mt-3 text-xs text-red-400 transition hover:text-red-300"
                        >
                            Remove digital file
                        </button>
                    )}
                </div>

                <div>
                    <label className={labelClass}>
                        File Type *
                    </label>

                    <input
                        name="fileType"
                        value={formData.fileType}
                        onChange={handleChange}
                        placeholder="Example: PDF, ZIP, PSD"
                        className={inputClass}
                    />
                </div>
            </section>

            {/* Pricing */}
            <section className="space-y-5 rounded-xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">

                <h2 className="text-lg font-semibold text-[#F4FBFC]">
                    Pricing
                </h2>

                <div className="grid gap-5 md:grid-cols-2">

                    <div>
                        <label className={labelClass}>
                            Regular Price (USD) *
                        </label>

                        <input
                            type="number"
                            name="regularPrice"
                            min="0.01"
                            step="0.01"
                            value={formData.regularPrice}
                            onChange={handleChange}
                            placeholder="15.00"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            Discount Price (USD)
                        </label>

                        <input
                            type="number"
                            name="discountPrice"
                            min="0.01"
                            step="0.01"
                            value={formData.discountPrice}
                            onChange={handleChange}
                            placeholder="10.00"
                            className={inputClass}
                        />
                    </div>
                </div>
            </section>

            {/* Product Tags */}
            <section className="space-y-4 rounded-xl border border-[#294D61] bg-[#072E33] p-5 md:p-7">

                <div>
                    <h2 className="text-lg font-semibold text-[#F4FBFC]">
                        Product Tags
                    </h2>

                    <p className="mt-1 text-sm text-[#6DA5C0]">
                        Add keywords to help customers discover your product.
                    </p>
                </div>

                <div className="flex gap-2">

                    <input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addTag();
                            }
                        }}
                        placeholder="Enter a tag"
                        className={inputClass}
                    />

                    <button
                        type="button"
                        onClick={addTag}
                        className="rounded-lg bg-[#0F969C] px-4 text-white transition hover:bg-[#35D5D0] hover:text-[#05161A]"
                    >
                        <Plus size={20} />
                    </button>
                </div>

                <div className="flex flex-wrap gap-2">

                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="inline-flex items-center gap-2 rounded-md border border-[#294D61] bg-[#05161A] px-3 py-2 text-sm text-[#35D5D0]"
                        >
                            {tag}

                            <button
                                type="button"
                                onClick={() => removeTag(tag)}
                                aria-label={`Remove ${tag}`}
                            >
                                <X size={14} />
                            </button>
                        </span>
                    ))}
                </div>
            </section>

            {/* Submission Messages */}
            {submitError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {submitError}
                </div>
            )}

            {successMessage && (
                <div className="rounded-lg border border-[#35D5D0]/30 bg-[#0F969C]/10 px-4 py-3 text-sm text-[#35D5D0]">
                    {successMessage}
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse justify-end gap-3 pb-8 sm:flex-row">

                <Link
                    href="/dashboard/seller/products"
                    className="rounded-lg border border-[#294D61] px-6 py-3 text-center text-sm font-medium text-[#F4FBFC] transition hover:bg-[#072E33]"
                >
                    Cancel
                </Link>

                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || isUploading}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#0F969C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting ? (
                        <>
                            <Loader2 size={17} className="animate-spin" />
                            Creating Product...
                        </>
                    ) : (
                        "Create Product"
                    )}
                </button>
            </div>
        </div>
    );
}
