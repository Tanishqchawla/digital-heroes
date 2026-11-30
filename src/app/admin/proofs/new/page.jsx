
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

export default function NewProofPage() {
  const router = useRouter();
  const notify = useNotification();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [form, setForm] = useState({
    order_id: "",
    artwork_url: "",
    preview_url: "",
  });

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch("/api/admin/proofs/options", {
          cache: "no-store",
        });
        const json = await response.json();

        if (!response.ok) throw new Error(json.message || "Unable to load orders");

        setOrders(json.data?.orders || []);
      } catch (error) {
        notify.error(error.message || "Unable to load orders");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [notify]);

  async function uploadFile(file, field) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify.error("Please select an image file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      notify.error("Image must be below 10 MB");
      return;
    }

    setUploading(field);

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `proofs/${field}/${Date.now()}-${Math.random()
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

      setForm((prev) => ({ ...prev, [field]: publicData.publicUrl }));
      notify.success("File uploaded successfully");
    } catch (error) {
      console.error("PROOF UPLOAD ERROR:", error);
      notify.error(error.message || "Upload failed");
    } finally {
      setUploading("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.order_id) {
      notify.warning("Please select an order");
      return;
    }

    if (!form.artwork_url && !form.preview_url) {
      notify.warning("Upload artwork or preview image");
      return;
    }

    if (uploading) {
      notify.warning("Please wait for upload to finish");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/proofs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Unable to create proof");

      notify.success("Proof created successfully");
      router.push(`/admin/proofs/${json.data.id}`);
      router.refresh();
    } catch (error) {
      console.error("CREATE PROOF ERROR:", error);
      notify.error(error.message || "Unable to create proof");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  function ImageUpload({ label, field }) {
    return (
      <div>
        <label className="mb-2 block text-sm font-semibold text-[#30352D]">
          {label}
        </label>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 py-3 text-sm font-semibold">
            {uploading === field ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <ImagePlus size={17} />
            )}
            {uploading === field ? "Uploading..." : "Choose Image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={Boolean(uploading)}
              onChange={(e) => {
                uploadFile(e.target.files?.[0], field);
                e.target.value = "";
              }}
            />
          </label>

          {form[field] && (
            <div className="relative">
              <img
                src={form[field]}
                alt={label}
                className="h-24 w-24 rounded-xl border border-[#E6E8E1] object-cover"
              />
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, [field]: "" }))}
                className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white"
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/proofs"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500"
          >
            <ArrowLeft size={16} /> Back to Proof Approvals
          </Link>
          <h1 className="text-2xl font-bold text-[#171C16]">Create Proof</h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload artwork and preview for an order
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || Boolean(uploading)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving || uploading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Creating..." : "Create Proof"}
        </button>
      </div>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-5 text-lg font-bold text-[#171C16]">Order Information</h2>

        <label className="mb-2 block text-sm font-semibold text-[#30352D]">
          Select Order *
        </label>

        <select
          className={inputClass}
          value={form.order_id}
          onChange={(e) => setForm((prev) => ({ ...prev, order_id: e.target.value }))}
          disabled={loading}
        >
          <option value="">
            {loading ? "Loading orders..." : "Select order"}
          </option>
          {orders.map((order) => (
            <option key={order.id} value={order.id}>
              {order.order_number || order.id} —{" "}
              {order.customer?.full_name || "Customer"} — {order.status || "—"}
            </option>
          ))}
        </select>

        {!loading && orders.length === 0 && (
          <p className="mt-2 text-sm text-amber-700">
            No orders found. Create an order before creating a proof.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-5 text-lg font-bold text-[#171C16]">
          Artwork & Preview
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <ImageUpload label="Artwork File" field="artwork_url" />
          <ImageUpload label="Customer Preview" field="preview_url" />
        </div>
      </section>

      <div className="flex justify-end gap-3 pb-6">
        <Link
          href="/admin/proofs"
          className="rounded-xl border border-[#E6E8E1] px-5 py-3 text-sm font-semibold"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving || Boolean(uploading)}
          className="rounded-xl bg-[#171C16] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Creating..." : "Create Proof"}
        </button>
      </div>
    </form>
  );
}
