
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const statusStyle = {
  draft: "bg-gray-100 text-gray-700",
  submitted: "bg-blue-100 text-blue-700",
  approved: "bg-green-100 text-green-700",
  archived: "bg-orange-100 text-orange-700",
};

export default function DesignsPage() {
  const notify = useNotification();

  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    limit: 10,
  });
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDesigns = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(`/api/admin/designs?${params}`, {
        cache: "no-store",
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Unable to load designs");

      setDesigns(json.data?.designs || []);
      setPagination(json.data?.pagination || {
        total: 0,
        totalPages: 0,
        limit: 10,
      });
    } catch (error) {
      console.error("DESIGNS LIST ERROR:", error);
      notify.error(error.message || "Unable to load designs");
    } finally {
      setLoading(false);
    }
  }, [search, status, page, notify]);

  useEffect(() => {
    loadDesigns();
  }, [loadDesigns]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  async function handleDelete() {
    if (!deleteItem) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/designs/${deleteItem.id}`, {
        method: "DELETE",
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Delete failed");

      notify.success("Design deleted successfully");
      setDeleteItem(null);
      loadDesigns();
    } catch (error) {
      notify.error(error.message || "Unable to delete design");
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
          <h1 className="text-2xl font-bold text-[#171C16]">Designs</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer designs, artwork and approvals
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadDesigns}
            disabled={loading}
            className="rounded-xl border border-[#E6E8E1] bg-white p-3 text-[#30352D]"
            title="Refresh"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>

          <Link
            href="/admin/designs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} /> Add Design
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <p className="text-sm text-gray-500">Total Designs</p>
          <p className="mt-2 text-2xl font-bold text-[#171C16]">
            {pagination.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <p className="text-sm text-gray-500">Designs on This Page</p>
          <p className="mt-2 text-2xl font-bold text-[#171C16]">
            {designs.length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E8E1] bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            className={`${inputClass} w-full pl-11`}
            placeholder="Search design name..."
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
          <option value="draft">Draft</option>
          <option value="submitted">Submitted</option>
          <option value="approved">Approved</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6E8E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#F7F7F4]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Design</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E6E8E1]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-sm text-gray-500">
                    Loading designs...
                  </td>
                </tr>
              ) : designs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-sm text-gray-500">
                    No designs found
                  </td>
                </tr>
              ) : (
                designs.map((design) => (
                  <tr key={design.id} className="hover:bg-[#FAFBF8]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {design.preview_url || design.artwork_url ? (
                          <img
                            src={design.preview_url || design.artwork_url}
                            alt={design.name}
                            className="h-12 w-12 rounded-lg border border-[#E6E8E1] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F0F3E8] text-[#617D2B]">
                            <ImageIcon size={20} />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-[#171C16]">{design.name}</p>
                          <p className="max-w-[160px] truncate text-xs text-gray-400">
                            {design.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {design.customer?.full_name || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {design.product?.name || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[design.status] || statusStyle.draft}`}>
                        {design.status || "draft"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {design.created_at
                        ? new Date(design.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/designs/${design.id}`}
                          title="View design"
                          className="rounded-lg border border-[#E6E8E1] p-2 hover:bg-[#F0F3E8]"
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          href={`/admin/designs/${design.id}/edit`}
                          title="Edit design"
                          className="rounded-lg border border-[#E6E8E1] p-2 hover:bg-[#F0F3E8]"
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteItem(design)}
                          title="Delete design"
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
            Showing {designs.length ? (page - 1) * 10 + 1 : 0}
            {" - "}
            {(page - 1) * 10 + designs.length} of {pagination.total} designs
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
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
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-lg border border-[#E6E8E1] p-2 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      {deleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#171C16]">Delete Design?</h3>
            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete "{deleteItem.name}"? This action cannot be undone.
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
                {deleting ? "Deleting..." : "Delete Design"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
