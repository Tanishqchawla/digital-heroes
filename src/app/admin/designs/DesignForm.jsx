
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import {
  ArrowLeft,
  Save,
  Loader2,
  ImagePlus,
  X,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

const statuses = ["draft", "submitted", "approved", "archived"];

export default function DesignForm({ designId }) {
  const router = useRouter();
  const notify = useNotification();
  const isEdit = Boolean(designId);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingField, setUploadingField] = useState("");

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [designDataText, setDesignDataText] = useState("{}");

  const [form, setForm] = useState({
    name: "",
    customer_id: "",
    product_id: "",
    artwork_url: "",
    preview_url: "",
    status: "draft",
  });

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm text-[#171C16] outline-none focus:border-[#8AA93B]";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#30352D]";

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  useEffect(() => {
    let mounted = true;

    async function loadForm() {
      try {
        const optionsResponse = await fetch(
          "/api/admin/designs/options",
          { cache: "no-store" }
        );
        const optionsJson = await optionsResponse.json();

        if (!optionsResponse.ok) {
          throw new Error(optionsJson.message || "Unable to load customers/products");
        }

        if (!mounted) return;

        setCustomers(optionsJson.data?.customers || []);
        setProducts(optionsJson.data?.products || []);

        if (!designId) return;

        const response = await fetch(`/api/admin/designs/${designId}`, {
          cache: "no-store",
        });
        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.message || "Unable to load design");
        }

        const design = json.data?.design || json.data;

        if (!design?.id) {
          throw new Error("Design details not found");
        }

        if (!mounted) return;

        setForm({
          name: design.name || "",
          customer_id: design.customer_id || "",
          product_id: design.product_id || "",
          artwork_url: design.artwork_url || "",
          preview_url: design.preview_url || "",
          status: design.status || "draft",
        });

        setDesignDataText(
          JSON.stringify(design.design_data || {}, null, 2)
        );
      } catch (error) {
        console.error("DESIGN FORM LOAD ERROR:", error);
        notify.error(error.message || "Unable to load design");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadForm();

    return () => {
      mounted = false;
    };
  }, [designId, notify]);

  async function uploadImage(file, field) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify.error("Please select an image file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      notify.error("Image must be below 10 MB");
      return;
    }

    setUploading(true);
    setUploadingField(field);

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `designs/${field}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

      const { data, error } = await supabase.storage
        .from("design-files")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (error) throw error;

      const { data: publicData } = supabase.storage
        .from("design-files")
        .getPublicUrl(data.path);

      updateField(field, publicData.publicUrl);
      notify.success(
        field === "artwork_url" ? "Artwork uploaded" : "Preview uploaded"
      );
    } catch (error) {
      console.error("DESIGN IMAGE UPLOAD ERROR:", error);
      notify.error(error.message || "Image upload failed");
    } finally {
      setUploading(false);
      setUploadingField("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      notify.warning("Design name is required");
      return;
    }

    if (!form.customer_id) {
      notify.warning("Please select a customer");
      return;
    }

    if (uploading) {
      notify.warning("Please wait for upload to finish");
      return;
    }

    let parsedDesignData;

    try {
      parsedDesignData = JSON.parse(designDataText || "{}");

      if (
        parsedDesignData === null ||
        Array.isArray(parsedDesignData) ||
        typeof parsedDesignData !== "object"
      ) {
        throw new Error("Design data must be a JSON object");
      }
    } catch (error) {
      notify.error(`Invalid Design Data JSON: ${error.message}`);
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        product_id: form.product_id || null,
        artwork_url: form.artwork_url || null,
        preview_url: form.preview_url || null,
        design_data: parsedDesignData,
      };

      const response = await fetch(
        isEdit
          ? `/api/admin/designs/${designId}`
          : "/api/admin/designs",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to save design");
      }

      notify.success(
        isEdit ? "Design updated successfully" : "Design created successfully"
      );

      router.push("/admin/designs");
      router.refresh();
    } catch (error) {
      console.error("SAVE DESIGN ERROR:", error);
      notify.error(error.message || "Unable to save design");
    } finally {
      setSaving(false);
    }
  }

  function ImageUploader({ label, field }) {
    const url = form[field];

    return (
      <div>
        <label className={labelClass}>{label}</label>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 py-3 text-sm font-semibold hover:border-[#8AA93B]">
            {uploading && uploadingField === field ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <ImagePlus size={17} />
            )}

            {uploading && uploadingField === field
              ? "Uploading..."
              : "Choose Image"}

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                uploadImage(e.target.files?.[0], field);
                e.target.value = "";
              }}
            />
          </label>

          {url && (
            <div className="relative">
              <img
                src={url}
                alt={label}
                className="h-24 w-24 rounded-xl border border-[#E6E8E1] object-cover"
              />
              <button
                type="button"
                onClick={() => updateField(field, "")}
                className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white"
                title="Remove image"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <span className="text-xs text-gray-500">PNG, JPG, WEBP · Max 10 MB</span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#8AA93B]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/designs"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500"
          >
            <ArrowLeft size={16} /> Back to Designs
          </Link>
          <h1 className="text-2xl font-bold text-[#171C16]">
            {isEdit ? "Edit Design" : "Add Design"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer artwork and design details
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving || uploading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {uploading ? "Uploading..." : saving ? "Saving..." : "Save Design"}
        </button>
      </div>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-5 text-lg font-bold text-[#171C16]">
          Design Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelClass}>Design Name *</label>
            <input
              className={inputClass}
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Enter design name"
            />
          </div>

          <div>
            <label className={labelClass}>Customer *</label>
            <select
              className={inputClass}
              value={form.customer_id}
              onChange={(e) => updateField("customer_id", e.target.value)}
            >
              <option value="">Select customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.full_name || "Unnamed Customer"}
                  {customer.phone ? ` - ${customer.phone}` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Product</label>
            <select
              className={inputClass}
              value={form.product_id}
              onChange={(e) => updateField("product_id", e.target.value)}
            >
              <option value="">Select product (optional)</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => updateField("status", e.target.value)}
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-5 text-lg font-bold text-[#171C16]">
          Artwork & Preview
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          <ImageUploader label="Artwork File" field="artwork_url" />
          <ImageUploader label="Preview Image" field="preview_url" />
        </div>
      </section>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-2 text-lg font-bold text-[#171C16]">
          Design Data
        </h2>
        <p className="mb-4 text-sm text-gray-500">
          Optional JSON data for design configuration and editor metadata
        </p>
        <textarea
          rows={9}
          className={`${inputClass} font-mono`}
          value={designDataText}
          onChange={(e) => setDesignDataText(e.target.value)}
          spellCheck={false}
        />
      </section>

      <div className="flex justify-end gap-3 pb-6">
        <Link
          href="/admin/designs"
          className="rounded-xl border border-[#E6E8E1] px-5 py-3 text-sm font-semibold"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-xl bg-[#171C16] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : isEdit ? "Update Design" : "Create Design"}
        </button>
      </div>
    </form>
  );
}
