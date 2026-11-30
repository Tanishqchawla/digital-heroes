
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
  Printer,
  Clock3,
  CheckCircle2,
  Settings2,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const stages = [
  "queued",
  "prepress",
  "printing",
  "finishing",
  "quality_check",
  "completed",
];

const statusClasses = {
  queued: "bg-gray-100 text-gray-700",
  prepress: "bg-blue-100 text-blue-700",
  printing: "bg-indigo-100 text-indigo-700",
  finishing: "bg-orange-100 text-orange-700",
  quality_check: "bg-amber-100 text-amber-800",
  completed: "bg-green-100 text-green-800",
};

const stageLabels = {
  queued: "Queued",
  prepress: "Prepress",
  printing: "Printing",
  finishing: "Finishing",
  quality_check: "Quality Check",
  completed: "Completed",
};

export default function ProductionPage() {
  const notify = useNotification();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(`/api/admin/production?${params}`, {
        cache: "no-store",
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to load production jobs");
      }

      setJobs(json.data?.jobs || []);
      setPagination(json.data?.pagination || { total: 0, totalPages: 0 });
    } catch (error) {
      console.error("PRODUCTION LIST ERROR:", error);
      notify.error(error.message || "Unable to load production jobs");
    } finally {
      setLoading(false);
    }
  }, [search, status, page, notify]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  async function quickUpdate(job, nextStatus) {
    try {
      const response = await fetch(`/api/admin/production/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Status update failed");

      notify.success(`Production moved to ${stageLabels[nextStatus]}`);
      loadJobs();
    } catch (error) {
      notify.error(error.message || "Unable to update production status");
    }
  }


async function handleDelete() {
  if (!deleteItem) return;

  setDeleting(true);

  try {
    const response = await fetch(`/api/admin/production/${deleteItem.id}`, {
      method: "DELETE",
    });

    const json = await response.json();

    if (!response.ok) {
      throw new Error(json.message || "Unable to delete production job");
    }

    notify.success("Production job deleted successfully");
    setDeleteItem(null);
    await loadJobs();
  } catch (error) {
    notify.error(error.message || "Delete failed");
  } finally {
    setDeleting(false);
  }
}

  const countFor = (key) =>
    jobs.filter((job) => job.status === key).length;

  const inputClass =
    "rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C16]">Production</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track print jobs from prepress to final quality check
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadJobs}
            disabled={loading}
            className="rounded-xl border border-[#E6E8E1] bg-white p-3"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>

          <Link
            href="/admin/production/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} /> Create Job
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Jobs", value: pagination.total, icon: Printer },
          { label: "Queued", value: countFor("queued"), icon: Clock3 },
          { label: "In Progress", value: jobs.filter((j) => ["prepress", "printing", "finishing", "quality_check"].includes(j.status)).length, icon: Settings2 },
          { label: "Completed", value: countFor("completed"), icon: CheckCircle2 },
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

      {/* Production stage overview */}
      <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {stages.map((stage) => (
          <button
            type="button"
            key={stage}
            onClick={() => setStatus(status === stage ? "" : stage)}
            className={`rounded-xl border p-3 text-left transition ${
              status === stage
                ? "border-[#8AA93B] bg-[#F0F3E8]"
                : "border-[#E6E8E1] bg-white hover:bg-[#F7F7F4]"
            }`}
          >
            <p className="text-xs text-gray-500">{stageLabels[stage]}</p>
            <p className="mt-1 text-xl font-bold text-[#171C16]">
              {countFor(stage)}
            </p>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E8E1] bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            className={`${inputClass} w-full pl-11`}
            placeholder="Search order number, customer or assignee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className={inputClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Stages</option>
          {stages.map((stage) => (
            <option key={stage} value={stage}>{stageLabels[stage]}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6E8E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-[#F7F7F4]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Job / Order</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Assigned To</th>
                <th className="px-5 py-4">Production Stage</th>
                <th className="px-5 py-4">Started</th>
                <th className="px-5 py-4">Quick Update</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E6E8E1]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-sm text-gray-500">
                    Loading production jobs...
                  </td>
                </tr>
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-sm text-gray-500">
                    No production jobs found
                  </td>
                </tr>
              ) : (
                jobs.map((job) => {
                  const currentIndex = stages.indexOf(job.status);
                  const nextStatus = stages[currentIndex + 1];

                  return (
                    <tr key={job.id} className="hover:bg-[#FAFBF8]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#171C16]">
                          {job.order?.order_number || "Order"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Job #{String(job.id).slice(0, 8)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {job.customer?.full_name || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {job.assignee?.full_name || "Unassigned"}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[job.status] || statusClasses.queued}`}>
                          {stageLabels[job.status] || job.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {job.started_at
                          ? new Date(job.started_at).toLocaleDateString("en-IN")
                          : "Not started"}
                      </td>

                      <td className="px-5 py-4">
                        {nextStatus ? (
                          <button
                            type="button"
                            onClick={() => quickUpdate(job, nextStatus)}
                            className="rounded-lg bg-[#F0F3E8] px-3 py-2 text-xs font-semibold text-[#526D25] hover:bg-[#E7EDD9]"
                          >
                            Move to {stageLabels[nextStatus]}
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-green-700">
                            Completed
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/production/${job.id}`}
                            title="View job"
                            className="rounded-lg border border-[#E6E8E1] p-2 hover:bg-[#F0F3E8]"
                          >
                            <Eye size={16} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteItem(job)}
                            title="Delete job"
                            className="rounded-lg border border-[#E6E8E1] p-2 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E8E1] px-5 py-4">
          <p className="text-sm text-gray-500">
            Showing {jobs.length ? (page - 1) * 10 + 1 : 0}
            {" - "}
            {(page - 1) * 10 + jobs.length} of {pagination.total} jobs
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
            <h3 className="text-lg font-bold text-[#171C16]">Delete Production Job?</h3>
            <p className="mt-2 text-sm text-gray-500">
              Delete the production job for order{" "}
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
                {deleting ? "Deleting..." : "Delete Job"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
