
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  Download,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Layers3,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";
import { PageHeading } from "@/components/admin/page-heading";
import { StatusPill } from "@/components/admin/status-pill";

const LIMIT = 10;

export default function DivisionsPage() {
  const [divisions, setDivisions] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
const notify = useNotification();
const [confirmDelete, setConfirmDelete] = useState(null);
  const fetchDivisions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const response = await fetch(
        `/api/admin/divisions?${params.toString()}`,
        {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch divisions.");
      }

      setDivisions(result.data?.divisions || []);
      setTotal(result.data?.count || 0);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setDivisions([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(fetchDivisions, 300);
    return () => clearTimeout(timer);
  }, [fetchDivisions]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

 const handleDelete = async () => {
  if (!confirmDelete) return;

  const { id, name } = confirmDelete;

  try {
    setDeletingId(id);

    const response = await fetch(`/api/admin/divisions/${id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to delete division.");
    }

    setConfirmDelete(null);
    notify.success(`"${name}" deleted successfully!`);

    await fetchDivisions();
  } catch (err) {
    notify.error(err.message || "Unable to delete division.");
  } finally {
    setDeletingId(null);
  }
};

  const exportCSV = () => {
    const headers = ["Name", "Slug", "Description", "Status"];

    const csvRows = [
      headers,
      ...divisions.map((item) => [
        item.name,
        item.slug,
        item.description || "",
        item.is_active ? "Active" : "Inactive",
      ]),
    ];

    const csv = csvRows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "digital-heroes-divisions.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const startRecord = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const endRecord = Math.min(page * LIMIT, total);

  return (
    <>
      <PageHeading
        eyebrow="CATALOGUE / STRUCTURE"
        title="Divisions"
        description="Organise the storefront into clear product families."
      />

      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#e5e8df] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[#e8ebe4] bg-[#fbfcf9] px-3 sm:max-w-sm">
          <Search size={16} className="text-[#92988d]" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search divisions..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-full border border-[#e5e8df] bg-white px-4 text-xs font-semibold outline-none"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={fetchDivisions}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-[#e5e8df] px-4 py-2.5 text-xs font-semibold hover:bg-[#f7f8f4]"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={!divisions.length}
            className="inline-flex items-center gap-2 rounded-full border border-[#e5e8df] px-4 py-2.5 text-xs font-semibold hover:bg-[#f7f8f4] disabled:opacity-40"
          >
            <Download size={14} />
            Export
          </button>

          <Link
            href="/admin/divisions/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#171c16] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#343d2e]"
          >
            <Plus size={15} />
            Add division
          </Link>
        </div>
      </div>

      {/* Table heading */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold">All divisions</p>
          <p className="mt-1 text-[10px] text-[#92988d]">
            Live data from Supabase
          </p>
        </div>

        <span className="rounded-full bg-[#edf2e5] px-3 py-1.5 text-[10px] font-bold text-[#718d30]">
          {total} records
        </span>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#e5e8df] bg-white">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <RefreshCw size={24} className="animate-spin text-[#8aa93b]" />
            <p className="text-sm text-[#777c73]">Loading divisions...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-sm font-semibold text-red-600">{error}</p>
            <button
              onClick={fetchDivisions}
              className="rounded-full bg-[#171c16] px-5 py-2.5 text-xs font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : divisions.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf2e5] text-[#8aa93b]">
              <Layers3 size={22} />
            </div>
            <p className="font-semibold text-[#171c16]">
              No divisions found
            </p>
            <p className="text-xs text-[#777c73]">
              Create your first division or change your search.
            </p>
            <Link
              href="/admin/divisions/new"
              className="rounded-full bg-[#171c16] px-5 py-2.5 text-xs font-bold text-white"
            >
              Add your first division
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="border-b border-[#e9ebe5] bg-[#fbfcf9]">
                <tr>
                  {["Division", "Slug", "Description", "Status", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[#858b80]"
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#eff0eb]">
                {divisions.map((division) => (
                  <tr
                    key={division.id}
                    className="transition hover:bg-[#fbfcf9]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[#171c16]">
                        {division.name}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-[#f2f4ef] px-2 py-1 font-mono text-[11px] text-[#777c73]">
                        {division.slug}
                      </span>
                    </td>

                    <td className="max-w-xs px-5 py-4 text-xs text-[#777c73]">
                      {division.description || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusPill>
                        {division.is_active ? "Active" : "Inactive"}
                      </StatusPill>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/divisions/${division.id}/edit`}
                          title="Edit division"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#e5e8df] hover:bg-[#edf2e5]"
                        >
                          <Pencil size={14} />
                        </Link>

                        <button
                          title="Delete division"
                          disabled={deletingId === division.id}
                      onClick={() =>
  setConfirmDelete({
    id: division.id,
    name: division.name,
  })
}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#f1dddd] text-red-500 hover:bg-red-50 disabled:opacity-40"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
{confirmDelete && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-red-50 text-red-500">
        <Trash2 size={22} />
      </div>

      <h3 className="text-lg font-bold text-[#171c16]">
        Delete division?
      </h3>

      <p className="mt-2 text-sm leading-6 text-[#777c73]">
        Are you sure you want to delete{" "}
        <strong className="text-[#171c16]">
          {confirmDelete.name}
        </strong>
        ? This action cannot be undone.
      </p>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          disabled={deletingId !== null}
          onClick={() => setConfirmDelete(null)}
          className="rounded-full border border-[#e5e8df] px-5 py-2.5 text-xs font-bold text-[#343a31]"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={deletingId !== null}
          onClick={handleDelete}
          className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
        >
          {deletingId ? "Deleting..." : "Yes, delete"}
        </button>
      </div>
    </div>
  </div>
)}
      {/* Pagination */}
      <div className="mt-4 flex flex-col gap-3 text-xs text-[#92988d] sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {startRecord}–{endRecord} of {total} records
        </span>

        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#e5e8df] bg-white px-3 py-2 disabled:opacity-40"
          >
            <ChevronLeft size={14} />
            Previous
          </button>

          <span className="rounded-lg bg-[#171c16] px-3 py-2 font-bold text-white">
            {page} / {totalPages}
          </span>

          <button
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#e5e8df] bg-white px-3 py-2 disabled:opacity-40"
          >
            Next
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </>
  );
}
