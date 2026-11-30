
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileCheck,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const statusClasses = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  changes_requested: "bg-red-100 text-red-700",
};

export default function ProofsPage() {
  const notify = useNotification();

  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProofs = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(`/api/admin/proofs?${params}`, {
        cache: "no-store",
      });
      const json = await response.json();

      if (!response.ok) throw new Error(json.message || "Unable to load proofs");

      setProofs(json.data?.proofs || []);
      setPagination(json.data?.pagination || { total: 0, totalPages: 0 });
    } catch (error) {
      console.error("PROOFS LIST ERROR:", error);
      notify.error(error.message || "Unable to load proofs");
    } finally {
      setLoading(false);
    }
  }, [search, status, page, notify]);

  useEffect(() => {
    loadProofs();
  }, [loadProofs]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  async function handleDelete() {
    if (!deleteItem) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/proofs/${deleteItem.id}`, {
        method: "DELETE",
      });
      const json = await response.json();

      if (!response.ok) throw new Error(json.message || "Unable to delete proof");

      notify.success("Proof deleted successfully");
      setDeleteItem(null);
      loadProofs();
    } catch (error) {
      notify.error(error.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  const inputClass =
    "rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C16]">Proof Approvals</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review artwork proofs, track versions and manage customer approvals
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadProofs}
            disabled={loading}
            className="rounded-xl border border-[#E6E8E1] bg-white p-3"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>

          <Link
            href="/admin/proofs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} /> Create Proof
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Proofs",
            value: pagination.total,
            icon: FileCheck,
          },
          {
            label: "Pending on This Page",
            value: proofs.filter((p) => p.status === "pending").length,
            icon: FileCheck,
          },
          {
            label: "Approved on This Page",
            value: proofs.filter((p) => p.status === "approved").length,
            icon: FileCheck,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <p className="mt-2 text-2xl font-bold text-[#171C16]">
                    {item.value}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F0F3E8] p-3 text-[#617D2B]">
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E8E1] bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            className={`${inputClass} w-full pl-11`}
            placeholder="Search order number or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className={inputClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="changes_requested">Changes Requested</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6E8E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#F7F7F4]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Proof</th>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Version</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E6E8E1]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-sm text-gray-500">
                    Loading proofs...
                  </td>
                </tr>
              ) : proofs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-sm text-gray-500">
                    No proofs found
                  </td>
                </tr>
              ) : (
                proofs.map((proof) => (
                  <tr key={proof.id} className="hover:bg-[#FAFBF8]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {proof.preview_url || proof.artwork_url ? (
                          <img
                            src={proof.preview_url || proof.artwork_url}
                            alt="Proof"
                            className="h-12 w-12 rounded-lg border border-[#E6E8E1] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F0F3E8] text-[#617D2B]">
                            <FileCheck size={20} />
                          </div>
                        )}
                        <span className="text-sm font-semibold text-[#171C16]">
                          Proof #{String(proof.id).slice(0, 8)}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#30352D]">
                      {proof.order?.order_number || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {proof.customer?.full_name || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold">
                      v{proof.version}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[proof.status] || statusClasses.pending}`}>
                        {String(proof.status || "pending").replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {proof.created_at
                        ? new Date(proof.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/proofs/${proof.id}`}
                          title="View proof"
                          className="rounded-lg border border-[#E6E8E1] p-2 hover:bg-[#F0F3E8]"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteItem(proof)}
                          title="Delete proof"
                          className="rounded-lg border border-[#E6E8E1] p-2 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E8E1] px-5 py-4">
          <p className="text-sm text-gray-500">
            Showing {proofs.length ? (page - 1) * 10 + 1 : 0}
            {" - "}
            {(page - 1) * 10 + proofs.length} of {pagination.total} proofs
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-[#E6E8E1] p-2 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm text-gray-600">
              {page} / {Math.max(1, pagination.totalPages)}
            </span>
            <button
              type="button"
              disabled={loading || page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#E6E8E1] p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {deleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#171C16]">Delete Proof?</h3>
            <p className="mt-2 text-sm text-gray-500">
              Delete proof version v{deleteItem.version} for order{" "}
              {deleteItem.order?.order_number || ""}?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteItem(null)}
                disabled={deleting}
                className="rounded-xl border border-[#E6E8E1] px-4 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Proof"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
