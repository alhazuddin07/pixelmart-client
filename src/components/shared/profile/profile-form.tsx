
"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import {
  Camera,
  Loader2,
  Save,
  UserRound,
  Mail,
  ShieldCheck,
} from "lucide-react";

const CLOUDINARY_CLOUD_NAME = "rmzdnofn";
const CLOUDINARY_UPLOAD_PRESET = "pixelmart_unsigned";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

interface ICloudinaryResponse {
  secure_url: string;
  error?: {
    message?: string;
  };
}

function ProfileForm({
  initialName,
  initialImage,
  email,
  role,
}: {
  initialName: string;
  initialImage: string;
  email: string;
  role: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialName);
  const [image, setImage] = useState(initialImage);
  const [preview, setPreview] = useState(initialImage);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  // Upload profile image to Cloudinary
  const handleImageChange = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    setError("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      const message = "Only PNG, JPG and WEBP images are allowed.";

      setError(message);

      toast.add({
        title: "Invalid Image",
        description: message,
      });

      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      const message = "Profile picture must be less than 5 MB.";

      setError(message);

      toast.add({
        title: "Image Too Large",
        description: message,
      });

      return;
    }

    setUploading(true);

    try {
      const uploadData = new FormData();

      uploadData.append("file", file);
      uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      uploadData.append("folder", "pixelmart/profiles");

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: uploadData,
        }
      );

      const result =
        (await response.json()) as ICloudinaryResponse;

      if (!response.ok || !result.secure_url) {
        throw new Error(
          result.error?.message || "Image upload failed."
        );
      }

      setImage(result.secure_url);
      setPreview(result.secure_url);

      toast.add({
        title: "Image Uploaded",
        description: "Click Save Changes to update your profile picture.",
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to upload profile picture.";

      setError(message);

      toast.add({
        title: "Upload Failed",
        description: message,
      });
    } finally {
      setUploading(false);
    }
  };

  // Update profile information
  const handleSave = async () => {
    setError("");

    if (!name.trim()) {
      const message = "Name is required.";

      setError(message);

      toast.add({
        title: "Validation Error",
        description: message,
      });

      return;
    }

    setSaving(true);

    try {
      const result = await authClient.updateUser({
        name: name.trim(),
        ...(image ? { image } : {}),
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Profile update failed."
        );
      }

      toast.add({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update profile.";

      setError(message);

      toast.add({
        title: "Update Failed",
        description: message,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Heading */}
      <section>
        <h1 className="text-2xl font-bold text-[#F4FBFC] md:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-[#6DA5C0]">
          Manage your personal information and profile picture.
        </p>
      </section>

      {/* Profile Card */}
      <section className="rounded-2xl border border-[#294D61] bg-gradient-to-br from-[#0A3A40] to-[#072E33] p-6 md:p-8">
        {/* Profile Image */}
        <div className="flex flex-col items-center border-b border-[#294D61] pb-8 text-center">
          <div className="relative">
            {preview ? (
              <img
                src={preview}
                alt="Profile picture"
                className="h-32 w-32 rounded-full border-4 border-[#35D5D0]/30 object-cover shadow-lg"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-[#35D5D0]/30 bg-[#0C7075]">
                <UserRound
                  size={55}
                  className="text-[#35D5D0]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#072E33] bg-[#35D5D0] text-[#05161A] transition hover:bg-[#6DE8E3] disabled:opacity-50"
              aria-label="Change profile picture"
            >
              {uploading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Camera size={18} />
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              disabled={uploading}
              className="hidden"
            />
          </div>

          <h2 className="mt-4 text-xl font-bold text-[#F4FBFC]">
            {name || "User"}
          </h2>

          <p className="mt-1 text-sm text-[#6DA5C0]">
            {email}
          </p>

          <p className="mt-3 text-xs text-[#6DA5C0]">
            PNG, JPG or WEBP • Maximum 5 MB
          </p>
        </div>

        {/* Personal Information */}
        <div className="space-y-5 pt-7">
          <h3 className="text-lg font-semibold text-[#F4FBFC]">
            Personal Information
          </h3>

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#F4FBFC]">
              Full Name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
              />

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-[#294D61] bg-[#05161A] py-3 pl-11 pr-4 text-sm text-[#F4FBFC] outline-none transition placeholder:text-[#6DA5C0]/60 focus:border-[#35D5D0]"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#F4FBFC]">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6DA5C0]"
              />

              <input
                type="email"
                value={email}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-[#294D61] bg-[#05161A]/70 py-3 pl-11 pr-4 text-sm text-[#6DA5C0] outline-none"
              />
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#F4FBFC]">
              Account Role
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-[#294D61] bg-[#05161A] px-4 py-3">
              <ShieldCheck
                size={18}
                className="text-[#35D5D0]"
              />

              <span className="text-sm capitalize text-[#F4FBFC]">
                {role}
              </span>

              <span className="ml-auto text-xs text-[#6DA5C0]">
                Read only
              </span>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploading}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#0F969C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#35D5D0] hover:text-[#05161A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <Loader2
          className="animate-spin text-[#35D5D0]"
          size={32}
        />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="rounded-xl border border-[#294D61] bg-[#072E33] p-8 text-center text-[#F4FBFC]">
        Please sign in to view your profile.
      </div>
    );
  }

  const user = session.user as typeof session.user & {
    role?: string;
  };

  return (
    <ProfileForm
      key={user.id}
      initialName={user.name || ""}
      initialImage={user.image || ""}
      email={user.email}
      role={user.role || "buyer"}
    />
  );
}