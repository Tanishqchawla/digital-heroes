
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { ArrowLeft, Save, Loader2, Upload, X } from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

export default function NewProductionPage() {
  const router = useRouter();
  const notify = useNotification();

  const [orders, setOrders] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    order_id: "",
    assigned_to: "",
    production_file_url: "",
    notes: "",
  });

  useEffect(() => {
    async function loadOptions() {
      try {
        const response = await fetch("/api/admin/production/options", {
          cache: "no-store",
        });
        const json = await response.json();

        if (!response.ok) throw new Error(json.message || "Unable to load options");

        setOrders(json.data?.orders || []);
        setAssignees(json.data?.assignees || []);
      } catch (error) {
        notify.error(error.message || "Unable to load production options");
      } finally {
        setLoading(false);
      }
    }

    loadOptions();
  }, [notify]);

  async function uploadFile(file) {
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      notify.error("File size must be below 25 MB");
      return;
    }

    setUploading(true);

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "file";
      const path = `production/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

      const { data, error } = await supabase.storage
        .from("design-files")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type || "application/octet-stream",
        });

      if (error) throw error;

      const { data: publicData } = supabase.storage
        .from("design-files")
        .getPublicUrl(data.path);

      setForm((prev) => ({
        ...prev,
        production_file_url: publicData.publicUrl,
      }));

      notify.success("Production file uploaded");
    } catch (error) {
      console.error("PRODUCTION FILE UPLOAD ERROR:", error);
      notify.error(error.message || "File upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.order_id) {
      notify.warning("Select an approved order");
      return;
    }

    if (saving || uploading) return;

    setSaving(true);

    try {
      const response = await fetch("/api/admin/production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const json = await response.json();

      if (!response.ok) throw new Error(json.message || "Unable to create job");

      notify.success("Production job created successfully");
      router.push(`/admin/production/${json.data.id}`);
      router.refresh();
    } catch (error) {
      console.error("CREATE PRODUCTION ERROR:", error);
      notify.error(error.message || "Unable to create production job");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#8AA93B]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Link
          href="/admin/production"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500"
        >
          <ArrowLeft size={16} /> Back to Production
        </Link>
        <h1 className="text-2xl font-bold text-[#171C16]">Create Production Job</h1>
        <p className="mt-1 text-sm text-gray-500">
          Add an approved order to the production queue
        </p>
      </div>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-5 text-lg font-bold text-[#171C16]">
          Job Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Approved Order *
            </label>
            <select
              className={inputClass}
              value={form.order_id}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, order_id: e.target.value }))
              }
            >
              <option value="">Select approved order</option>
              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.order_number || order.id} —{" "}
                  {order.customer?.full_name || "Customer"}
                </option>
              ))}
            </select>

            {orders.length === 0 && (
              <p className="mt-2 text-xs text-amber-700">
                No orders with approved proofs are available.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Assign To
            </label>
            <select
              className={inputClass}
              value={form.assigned_to}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, assigned_to: e.target.value }))
              }
            >
              <option value="">Unassigned</option>
              {assignees.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.full_name || person.phone || person.id}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <h2 className="mb-2 text-lg font-bold text-[#171C16]">
          Production File
        </h2>
        <p className="mb-4 text-sm text-gray-500">
          Upload print-ready artwork, PDF or other production file
        </p>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 py-3 text-sm font-semibold">
          {uploading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Upload size={17} />
          )}
          {uploading ? "Uploading..." : "Choose Production File"}
          <input
            type="file"
            accept="image/*,.pdf,.ai,.psd,.svg,.eps,.zip"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              uploadFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>

        {form.production_file_url && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#F0F3E8] p-3">
            <a
              href={form.production_file_url}
              target="_blank"
              rel="noreferrer"
              className="truncate text-sm font-semibold text-[#526D25] underline"
            >
              View uploaded production file
            </a>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({ ...prev, production_file_url: "" }))
              }
              className="rounded-lg p-2 text-red-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <p className="mt-3 text-xs text-gray-500">
          Maximum 25 MB. Supported: PDF, AI, PSD, SVG, EPS, ZIP and images.
        </p>
      </section>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
        <label className="mb-2 block text-sm font-semibold">
          Production Notes
        </label>
        <textarea
          rows={5}
          className={inputClass}
          value={form.notes}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, notes: e.target.value }))
          }
          placeholder="Add print instructions, material details, finishing requirements..."
        />
      </section>

      <div className="flex justify-end gap-3 pb-6">
        <Link
          href="/admin/production"
          className="rounded-xl border border-[#E6E8E1] px-5 py-3 text-sm font-semibold"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving || uploading || orders.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          {saving ? "Creating..." : "Create Production Job"}
        </button>
      </div>
    </form>
  );
}
