
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Loader2,
  Image as ImageIcon,
  X,
} from "lucide-react";

import { useNotification } from "@/components/ui/notification-provider";

// Supabase browser client
const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

const emptyOption = {
  option_name: "",
  option_type: "select",
  options: "",
  is_required: false,
};

const emptyRule = {
  min_quantity: 1,
  max_quantity: "",
  discount_percent: 0,
  price_multiplier: 1,
  is_active: true,
};

export default function ProductForm({ productId }) {
  const router = useRouter();
  const notify = useNotification();

  const isEdit = Boolean(productId);

  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [divisions, setDivisions] = useState([]);
  const [options, setOptions] = useState([]);
  const [rules, setRules] = useState([]);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    division_id: "",
    description: "",
    base_price: "",
    image_url: "",
    is_active: true,
  });

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm text-[#171C16] outline-none transition focus:border-[#8AA93B] focus:ring-2 focus:ring-[#8AA93B]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#30352D]";

  // Generate slug
  function makeSlug(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  // Update form fields
  function updateField(key, value) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  // Load divisions and product details
  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        // Load divisions
        const divisionRes = await fetch(
          "/api/admin/products?resource=divisions",
          { cache: "no-store" }
        );

        const divisionJson = await divisionRes.json();

        if (!divisionRes.ok) {
          throw new Error(
            divisionJson.message || "Unable to load divisions"
          );
        }

        const divisionData =
          divisionJson.data?.divisions ??
          divisionJson.data?.data ??
          divisionJson.data ??
          divisionJson.divisions ??
          [];

        if (mounted) {
          setDivisions(
            Array.isArray(divisionData) ? divisionData : []
          );
        }

        // Add page doesn't need product details
        if (!productId) return;

        // Load existing product
        const response = await fetch(
          `/api/admin/products/${productId}`,
          { cache: "no-store" }
        );

        const json = await response.json();

        console.log("PRODUCT EDIT API RESPONSE:", json);

        if (!response.ok) {
          throw new Error(
            json.message || "Unable to fetch product"
          );
        }

        const productData =
          json.data?.product ??
          json.data?.data ??
          json.product ??
          json.data;

        if (
          !productData ||
          typeof productData !== "object" ||
          !productData.id
        ) {
          console.error("Invalid product response:", json);
          throw new Error("Product details not found in API response");
        }

        if (!mounted) return;

        setForm({
          name: productData.name || "",
          slug: productData.slug || "",
          division_id: productData.division_id || "",
          description: productData.description || "",
          base_price: productData.base_price ?? "",
          image_url: productData.image_url || "",
          is_active: productData.is_active !== false,
        });

        setOptions(
          Array.isArray(productData.product_options)
            ? productData.product_options.map((item) => ({
                ...item,
                options: Array.isArray(item.options)
                  ? item.options.join(", ")
                  : item.options || "",
              }))
            : []
        );

        setRules(
          Array.isArray(productData.pricing_rules)
            ? productData.pricing_rules
            : []
        );
      } catch (error) {
        console.error("PRODUCT FORM LOAD ERROR:", error);

        if (mounted) {
          notify.error(
            error.message || "Unable to load product"
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      mounted = false;
    };
  }, [productId, notify]);

  // Upload product image to Supabase Storage
  async function handleImageUpload(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify.error("Please select a valid image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify.error("Image size must be below 5 MB");
      return;
    }

    setUploading(true);

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";

      const fileName = `products/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

      const { data, error } = await supabase.storage
        .from("product-images")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (error) throw error;

      const { data: publicData } = supabase.storage
        .from("product-images")
        .getPublicUrl(data.path);

      updateField("image_url", publicData.publicUrl);

      notify.success("Product image uploaded successfully");
    } catch (error) {
      console.error("IMAGE UPLOAD ERROR:", error);
      notify.error(error.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  // Remove selected image from form
  function removeImage() {
    updateField("image_url", "");
  }

  // Update product option
  function updateOption(index, key, value) {
    setOptions((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    );
  }

  // Update pricing rule
  function updateRule(index, key, value) {
    setRules((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    );
  }

  // Save product
  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      notify.warning("Product name is required");
      return;
    }

    if (!form.division_id) {
      notify.warning("Please select a division");
      return;
    }

    if (
      form.base_price === "" ||
      Number(form.base_price) < 0 ||
      !Number.isFinite(Number(form.base_price))
    ) {
      notify.warning("Please enter a valid base price");
      return;
    }

    if (uploading) {
      notify.warning("Please wait for image upload to finish");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || makeSlug(form.name),
        division_id: form.division_id,
        description: form.description || "",
        base_price: Number(form.base_price),
        image_url: form.image_url || null,
        is_active: form.is_active,

        options: options
          .filter((item) => item.option_name?.trim())
          .map((item) => ({
            option_name: item.option_name.trim(),
            option_type: item.option_type || "select",
            options: String(item.options || "")
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean),
            is_required: Boolean(item.is_required),
          })),

        pricing_rules: rules.map((rule) => ({
          min_quantity: Number(rule.min_quantity || 1),
          max_quantity:
            rule.max_quantity === "" || rule.max_quantity == null
              ? null
              : Number(rule.max_quantity),
          discount_percent: Number(rule.discount_percent || 0),
          price_multiplier: Number(rule.price_multiplier || 1),
          is_active: rule.is_active !== false,
        })),
      };

      const response = await fetch(
        isEdit
          ? `/api/admin/products/${productId}`
          : "/api/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(
          json.message || "Unable to save product"
        );
      }

      notify.success(
        isEdit
          ? "Product updated successfully"
          : "Product created successfully"
      );

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      console.error("SAVE PRODUCT ERROR:", error);
      notify.error(error.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2
          className="animate-spin text-[#8AA93B]"
          size={30}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/products"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to Products
          </Link>

          <h1 className="text-2xl font-bold text-[#171C16]">
            {isEdit ? "Edit Product" : "Add Product"}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage product details, options and quantity pricing
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-5 py-3 text-sm font-semibold text-white hover:bg-[#30382B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving || uploading ? (
            <Loader2 className="animate-spin" size={17} />
          ) : (
            <Save size={17} />
          )}

          {uploading
            ? "Uploading Image..."
            : saving
            ? "Saving..."
            : "Save Product"}
        </button>
      </div>

      {/* Basic Information */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-5 text-lg font-bold text-[#171C16]">
          Basic Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">

          <div>
            <label className={labelClass}>Product Name *</label>
            <input
              className={inputClass}
              value={form.name}
              onChange={(e) => {
                const value = e.target.value;
                updateField("name", value);

                if (!isEdit || !form.slug) {
                  updateField("slug", makeSlug(value));
                }
              }}
              placeholder="Enter product name"
            />
          </div>

          <div>
            <label className={labelClass}>Slug *</label>
            <input
              className={inputClass}
              value={form.slug}
              onChange={(e) =>
                updateField("slug", makeSlug(e.target.value))
              }
              placeholder="product-slug"
            />
          </div>

          <div>
            <label className={labelClass}>Division *</label>
            <select
              className={inputClass}
              value={form.division_id}
              onChange={(e) =>
                updateField("division_id", e.target.value)
              }
            >
              <option value="">Select division</option>

              {divisions.map((division) => (
                <option key={division.id} value={division.id}>
                  {division.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Base Price (₹) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className={inputClass}
              value={form.base_price}
              onChange={(e) =>
                updateField("base_price", e.target.value)
              }
              placeholder="0.00"
            />
          </div>

          {/* Product Image Upload */}
          <div className="md:col-span-2">
            <label className={labelClass}>Product Image</label>

            <div className="flex flex-wrap items-center gap-4">

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-5 py-3 text-sm font-semibold text-[#30352D] hover:border-[#8AA93B]">
                {uploading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <ImageIcon size={18} />
                )}

                {uploading ? "Uploading..." : "Choose Image"}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    handleImageUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>

              {form.image_url && (
                <div className="relative">
                  <img
                    src={form.image_url}
                    alt="Product preview"
                    className="h-24 w-24 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] object-cover"
                  />

                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white shadow"
                    title="Remove image"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <span className="text-xs text-gray-500">
                PNG, JPG, WEBP · Maximum 5 MB
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              rows={4}
              className={inputClass}
              value={form.description}
              onChange={(e) =>
                updateField("description", e.target.value)
              }
              placeholder="Describe this product..."
            />
          </div>

          <label className="flex items-center gap-3 text-sm font-medium text-[#30352D]">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                updateField("is_active", e.target.checked)
              }
              className="h-4 w-4 accent-[#8AA93B]"
            />
            Product is active
          </label>
        </div>
      </section>

      {/* Product Options */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#171C16]">
              Product Options
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Add selectable options such as size, paper type or finish
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setOptions((prev) => [
                ...prev,
                { ...emptyOption },
              ])
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#F0F3E8] px-3 py-2 text-sm font-semibold text-[#40551D]"
          >
            <Plus size={16} />
            Add Option
          </button>
        </div>

        {options.length === 0 && (
          <p className="rounded-xl bg-[#F7F7F4] p-4 text-sm text-gray-500">
            No options added yet.
          </p>
        )}

        <div className="space-y-3">
          {options.map((option, index) => (
            <div
              key={option.id || index}
              className="grid gap-3 rounded-xl border border-[#E6E8E1] p-4 md:grid-cols-[1.2fr_0.8fr_1.5fr_auto] md:items-end"
            >
              <div>
                <label className={labelClass}>Option Name</label>
                <input
                  className={inputClass}
                  value={option.option_name || ""}
                  onChange={(e) =>
                    updateOption(index, "option_name", e.target.value)
                  }
                  placeholder="e.g. Size"
                />
              </div>

              <div>
                <label className={labelClass}>Type</label>
                <select
                  className={inputClass}
                  value={option.option_type || "select"}
                  onChange={(e) =>
                    updateOption(index, "option_type", e.target.value)
                  }
                >
                  <option value="select">Select</option>
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="checkbox">Checkbox</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Values (comma separated)
                </label>
                <input
                  className={inputClass}
                  value={option.options || ""}
                  onChange={(e) =>
                    updateOption(index, "options", e.target.value)
                  }
                  placeholder="Small, Medium, Large"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1 text-xs text-gray-600">
                  <input
                    type="checkbox"
                    checked={Boolean(option.is_required)}
                    onChange={(e) =>
                      updateOption(index, "is_required", e.target.checked)
                    }
                  />
                  Required
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setOptions((prev) =>
                      prev.filter((_, i) => i !== index)
                    )
                  }
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  title="Remove option"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Rules */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#171C16]">
              Pricing Rules
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Configure quantity-based discounts and price multipliers
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setRules((prev) => [
                ...prev,
                { ...emptyRule },
              ])
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#F0F3E8] px-3 py-2 text-sm font-semibold text-[#40551D]"
          >
            <Plus size={16} />
            Add Rule
          </button>
        </div>

        {rules.length === 0 && (
          <p className="rounded-xl bg-[#F7F7F4] p-4 text-sm text-gray-500">
            No pricing rules added yet.
          </p>
        )}

        <div className="space-y-3">
          {rules.map((rule, index) => (
            <div
              key={rule.id || index}
              className="grid gap-3 rounded-xl border border-[#E6E8E1] p-4 md:grid-cols-5 md:items-end"
            >
              <div>
                <label className={labelClass}>Min Quantity</label>
                <input
                  type="number"
                  min="1"
                  className={inputClass}
                  value={rule.min_quantity ?? 1}
                  onChange={(e) =>
                    updateRule(index, "min_quantity", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Max Quantity</label>
                <input
                  type="number"
                  min="1"
                  className={inputClass}
                  value={rule.max_quantity ?? ""}
                  onChange={(e) =>
                    updateRule(index, "max_quantity", e.target.value)
                  }
                  placeholder="No limit"
                />
              </div>

              <div>
                <label className={labelClass}>Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className={inputClass}
                  value={rule.discount_percent ?? 0}
                  onChange={(e) =>
                    updateRule(index, "discount_percent", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Price Multiplier</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={rule.price_multiplier ?? 1}
                  onChange={(e) =>
                    updateRule(index, "price_multiplier", e.target.value)
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-1 text-xs text-gray-600">
                  <input
                    type="checkbox"
                    checked={rule.is_active !== false}
                    onChange={(e) =>
                      updateRule(index, "is_active", e.target.checked)
                    }
                  />
                  Active
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setRules((prev) =>
                      prev.filter((_, i) => i !== index)
                    )
                  }
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  title="Remove pricing rule"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Actions */}
      <div className="flex justify-end gap-3 pb-6">
        <Link
          href="/admin/products"
          className="rounded-xl border border-[#E6E8E1] px-5 py-3 text-sm font-semibold text-[#30352D]"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving || uploading ? (
            <Loader2 className="animate-spin" size={17} />
          ) : (
            <Save size={17} />
          )}

          {uploading
            ? "Uploading..."
            : saving
            ? "Saving..."
            : isEdit
            ? "Update Product"
            : "Create Product"}
        </button>
      </div>
    </form>
  );
}
