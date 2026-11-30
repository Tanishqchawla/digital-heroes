
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  Loader2,
  MessageSquare,
  FileCheck,
  Clock,
  RotateCcw,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const statusClasses = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  changes_requested: "bg-red-100 text-red-700",
};

export default function ProofDetailsPage() {
  const { id } = useParams();
  const notify = useNotification();

  const [proof, setProof] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [comment, setComment] = useState("");

  const loadProof = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/proofs/${id}`, {
        cache: "no-store",
      });
      const json = await response.json();

      if (!response.ok) throw new Error(json.message || "Unable to load proof");

      const data = json.data?.proof || json.data;
      setProof(data);
      setComment(data.customer_comment || "");
    } catch (error) {
      console.error("PROOF DETAIL ERROR:", error);
      notify.error(error.message || "Unable to load proof");
    } finally {
      setLoading(false);
    }
  }, [id, notify]);

  useEffect(() => {
    if (id) loadProof();
  }, [id, loadProof]);

  async function updateStatus(status) {
    if (status === "changes_requested" && !comment.trim()) {
      notify.warning("Add a comment explaining the requested changes");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`/api/admin/proofs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          customer_comment: comment,
        }),
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Unable to update proof");

      notify.success(
        status === "approved"
          ? "Proof marked as approved"
          : status === "changes_requested"
            ? "Changes requested successfully"
            : "Proof moved to pending"
      );

      await loadProof();
    } catch (error) {
      notify.error(error.message || "Unable to update proof");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#8AA93B]" />
      </div>
    );
  }

  if (!proof) {
    return (
      <div className="rounded-2xl border border-[#E6E8E1] bg-white p-10 text-center">
        <p className="text-gray-500">Proof not found</p>
        <Link href="/admin/proofs" className="mt-4 inline-block text-sm font-semibold text-[#617D2B]">
          Back to Proof Approvals
        </Link>
      </div>
    );
  }

  const order = proof.order;
  const customer = proof.customer;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/proofs"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500"
          >
            <ArrowLeft size={16} /> Back to Proof Approvals
          </Link>
          <h1 className="text-2xl font-bold text-[#171C16]">
            Proof Review — Version {proof.version}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Order {order?.order_number || "—"}
          </p>
        </div>

        <button
          type="button"
          onClick={loadProof}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm font-semibold"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <h2 className="mb-4 text-lg font-bold text-[#171C16]">
            Customer Preview
          </h2>

          {proof.preview_url || proof.artwork_url ? (
            <img
              src={proof.preview_url || proof.artwork_url}
              alt="Proof preview"
              className="max-h-[600px] w-full rounded-xl bg-[#F7F7F4] object-contain"
            />
          ) : (
            <div className="flex min-h-[300px] items-center justify-center rounded-xl bg-[#F7F7F4] text-gray-400">
              <FileCheck size={42} />
            </div>
          )}

          {proof.artwork_url && (
            <a
              href={proof.artwork_url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-sm font-semibold text-[#617D2B] underline"
            >
              Open original artwork
            </a>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-4 text-lg font-bold text-[#171C16]">
              Proof Information
            </h2>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[proof.status] || statusClasses.pending}`}>
                  {String(proof.status).replaceAll("_", " ")}
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-500">Version</p>
                <p className="mt-1 font-semibold">v{proof.version}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Created</p>
                <p className="mt-1 text-sm">
                  {proof.created_at
                    ? new Date(proof.created_at).toLocaleString("en-IN")
                    : "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Approved At</p>
                <p className="mt-1 text-sm">
                  {proof.approved_at
                    ? new Date(proof.approved_at).toLocaleString("en-IN")
                    : "Not approved"}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-4 text-lg font-bold text-[#171C16]">
              Order & Customer
            </h2>
            <p className="text-xs text-gray-500">Order Number</p>
            <p className="mb-3 mt-1 font-semibold">
              {order?.order_number || "—"}
            </p>

            <p className="text-xs text-gray-500">Customer</p>
            <p className="mt-1 font-semibold">
              {customer?.full_name || "—"}
            </p>
            <p className="text-sm text-gray-500">{customer?.phone || "—"}</p>

            {customer?.id && (
              <Link
                href={`/admin/customers/${customer.id}`}
                className="mt-3 inline-block text-sm font-semibold text-[#617D2B]"
              >
                View Customer
              </Link>
            )}
          </section>

          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#171C16]">
              <MessageSquare size={18} /> Approval Feedback
            </h2>

            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add feedback or explain the requested changes..."
              className="w-full rounded-xl border border-[#E6E8E1] px-4 py-3 text-sm outline-none focus:border-[#8AA93B]"
            />

            <div className="mt-4 grid gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => updateStatus("approved")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171C16] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                <CheckCircle2 size={17} />
                Approve Proof
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => updateStatus("changes_requested")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 disabled:opacity-50"
              >
                <RotateCcw size={17} />
                Request Changes
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => updateStatus("pending")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6E8E1] px-4 py-3 text-sm font-semibold text-[#30352D] disabled:opacity-50"
              >
                <Clock size={17} />
                Set Pending
              </button>
            </div>

            {saving && (
              <p className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-500">
                <Loader2 size={14} className="animate-spin" /> Updating proof...
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Version history */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
        <h2 className="mb-4 text-lg font-bold text-[#171C16]">
          Proof Version History
        </h2>

        <div className="space-y-3">
          {(proof.versions || []).map((version) => (
            <div
              key={version.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E8E1] p-4"
            >
              <div>
                <p className="font-semibold text-[#171C16]">
                  Version {version.version}
                  {version.id === proof.id ? " (Current)" : ""}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {version.created_at
                    ? new Date(version.created_at).toLocaleString("en-IN")
                    : "—"}
                </p>
              </div>

              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[version.status] || statusClasses.pending}`}>
                {String(version.status).replaceAll("_", " ")}
              </span>

              {version.preview_url && (
                <a
                  href={version.preview_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-[#617D2B] underline"
                >
                  Open Preview
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
