
interface CloudinaryResponse {
  secure_url?: string;
  public_id?: string;
  error?: {
    message?: string;
  };
}

export const uploadImage = async (file: File): Promise<string> => {
  console.log("========== Cloudinary Upload Started ==========");

  console.log("File name:", file.name);
  console.log("File type:", file.type);
  console.log("File size:", `${(file.size / 1024 / 1024).toFixed(2)} MB`);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary configuration is missing.");
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Only JPG, PNG and WebP images are allowed.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must be less than 5MB.");
  }

  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", "pixelmart/profiles");

  try {
    console.log("Uploading image to Cloudinary...");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result: CloudinaryResponse = await response.json();

    console.log("Cloudinary HTTP Status:", response.status);
    console.log("Cloudinary Response:", result);

    if (!response.ok || !result.secure_url) {
      const errorMessage =
        result.error?.message || "Cloudinary image upload failed.";

      console.error("Cloudinary Upload Failed:", errorMessage);

      throw new Error(errorMessage);
    }

    console.log("Cloudinary Upload Successful!");
    console.log("Image URL:", result.secure_url);
    console.log("Public ID:", result.public_id);
    console.log("========== Cloudinary Upload Finished ==========");

    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw error;
  }
};
