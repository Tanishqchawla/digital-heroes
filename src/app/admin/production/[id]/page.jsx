
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import {
  ArrowLeft,
  Save,
  Loader2,
  Upload,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

const stages = [
  "queued",
  "prepress",
  "printing",
  "finishing",
  "quality_check",
  "completed",
];

const labels = {
  queued: "Queued",
  prepress: "Prepress",
  printing: "Printing",
  finishing: "Finishing",
  quality_check: "Quality Check",
  completed: "Completed",
};

export default function ProductionDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const notify = useNotification();

  const [job, setJob] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    status: "queued",
    assigned_to: "",
    production_file_url: "",
    notes: "",
  });

  const loadJob = useCallback(async () => {
    setLoading(true);

    try {
      const [jobResponse, optionsResponse] = await Promise.all([
        fetch(`/api/admin/production/${id}`, { cache: "no-store" }),
        fetch("/api/admin/production/options", { cache: "no-store" }),
      ]);

      const [jobJson, optionsJson] = await Promise.all([
        jobResponse.json(),
        optionsResponse.json(),
      ]);

      if (!jobResponse.ok) {
        throw new Error(jobJson.message || "Unable to load production job");
      }

      if (!optionsResponse.ok) {
        throw new Error(optionsJson.message || "Unable to load team members");
      }

      const data = jobJson.data?.job || jobJson.data;

      setJob(data);
      setAssignees(optionsJson.data?.assignees || []);
      setForm({
        status: data.status || "queued",
        assigned_to: data.assigned_to || "",
        production_file_url: data.production_file_url || "",
        notes: data.notes || "",
      });
    } catch (error) {
      console.error("PRODUCTION DETAIL ERROR:", error);
      notify.error(error.message || "Unable to load production job");
    } finally {
      setLoading(false);
    }
  }, [id, notify]);

  useEffect(() => {
    if (id) loadJob();
  }, [id, loadJob]);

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
      notify.error(error.message || "File upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (saving || uploading) return;

    setSaving(true);

    try {
      const response = await fetch(`/api/admin/production/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const json = await response.json();

      if (!response.ok) throw new Error(json.message || "Unable to update job");

      notify.success("Production job updated successfully");
      await loadJob();
      router.refresh();
    } catch (error) {
      notify.error(error.message || "Unable to update job");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#8AA93B]" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="rounded-2xl border border-[#E6E8E1] bg-white p-10 text-center">
        <p className="text-gray-500">Production job not found</p>
        <Link href="/admin/production" className="mt-4 inline-block text-sm font-semibold text-[#617D2B]">
          Back to Production
        </Link>
      </div>
    );
  }

  const currentIndex = stages.indexOf(form.status);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/production"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500"
        >
          <ArrowLeft size={16} /> Back to Production
        </Link>
        <h1 className="text-2xl font-bold text-[#171C16]">
          Production Job
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {job.order?.order_number || "Order"} · Job #{String(job.id).slice(0, 8)}
        </p>
      </div>

      {/* Pipeline */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
        <h2 className="mb-5 text-lg font-bold text-[#171C16]">
          Production Pipeline
        </h2>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {stages.map((stage, index) => {
            const active = index <= currentIndex;

            return (
              <div
                key={stage}
                className={`rounded-xl border p-3 ${
                  active
                    ? "border-[#8AA93B] bg-[#F0F3E8]"
                    : "border-[#E6E8E1] bg-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    size={17}
                    className={active ? "text-[#617D2B]" : "text-gray-300"}
                  />
                  <span className="text-xs font-semibold text-[#30352D]">
                    {labels[stage]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Order details */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <p className="text-sm text-gray-500">Order Number</p>
          <p className="mt-2 font-bold text-[#171C16]">
            {job.order?.order_number || "—"}
          </p>
          <p className="mt-3 text-xs text-gray-500">Customer</p>
          <p className="mt-1 font-semibold">
            {job.customer?.full_name || "—"}
          </p>
          <p className="text-sm text-gray-500">
            {job.customer?.phone || ""}
          </p>
          {job.customer?.id && (
            <Link
              href={`/admin/customers/${job.customer.id}`}
              className="mt-3 inline-block text-sm font-semibold text-[#617D2B]"
            >
              View Customer
            </Link>
          )}
        </div>

        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <p className="text-sm text-gray-500">Production Timing</p>
          <p className="mt-3 text-xs text-gray-500">Started At</p>
          <p className="mt-1 text-sm font-semibold">
            {job.started_at
              ? new Date(job.started_at).toLocaleString("en-IN")
              : "Not started"}
          </p>
          <p className="mt-3 text-xs text-gray-500">Completed At</p>
          <p className="mt-1 text-sm font-semibold">
            {job.completed_at
              ? new Date(job.completed_at).toLocaleString("en-IN")
              : "Not completed"}
          </p>
        </div>
      </section>

      {/* Update form */}
      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
          <h2 className="mb-5 text-lg font-bold text-[#171C16]">
            Manage Production
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Production Stage
              </label>
              <select
                className={inputClass}
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
              >
                {stages.map((stage) => (
                  <option key={stage} value={stage}>{labels[stage]}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Assign Production Team Member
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
          <h2 className="mb-4 text-lg font-bold text-[#171C16]">
            Production File
          </h2>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 py-3 text-sm font-semibold">
            {uploading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Upload size={17} />
            )}
            {uploading ? "Uploading..." : "Replace Production File"}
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
            <a
              href={form.production_file_url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 flex items-center gap-2 break-all text-sm font-semibold text-[#617D2B] underline"
            >
              Open production file <ExternalLink size={15} />
            </a>
          )}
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
            placeholder="Print instructions, material details, finishing requirements..."
          />
        </section>

        <div className="flex justify-end pb-6">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
            {saving ? "Saving..." : "Save Production Changes"}
          </button>
        </div>
      </form>

      {/* Approved proof references */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
        <h2 className="mb-4 text-lg font-bold text-[#171C16]">
          Approved Proofs
        </h2>

        {job.proofs?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {job.proofs.map((proof) => (
              <div key={proof.id} className="rounded-xl border border-[#E6E8E1] p-3">
                {proof.preview_url || proof.artwork_url ? (
                  <img
                    src={proof.preview_url || proof.artwork_url}
                    alt={`Proof version ${proof.version}`}
                    className="h-40 w-full rounded-lg bg-[#F7F7F4] object-contain"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-lg bg-[#F7F7F4] text-gray-400">
                    No preview
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Version {proof.version}</p>
                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                    {proof.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No proof records found.</p>
        )}
      </section>
    </div>
  );
}
