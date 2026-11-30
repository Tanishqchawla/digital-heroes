
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Eye,
  Trash2,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/components/admin/page-heading";
import { useNotification } from "@/components/ui/notification-provider";

const LIMIT = 10;

const ORDER_STATUSES = [
  "quote",
  "order",
  "artwork",
  "proof",
  "production",
  "completed",
  "cancelled",
];

const statusStyles = {
  quote: "bg-slate-100 text-slate-700",
  order: "bg-blue-50 text-blue-700",
  artwork: "bg-violet-50 text-violet-700",
  proof: "bg-amber-50 text-amber-700",
  production: "bg-orange-50 text-orange-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const normalized = status || "unknown";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${
        statusStyles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {normalized.replaceAll("_", " ")}
    </span>
  );
}

export default function OrdersPage() {
  const notify = useNotification();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
const router = useRouter();
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (paymentStatus) {
        params.set("payment_status", paymentStatus);
      }

      const response = await fetch(`/api/admin/orders?${params}`, {
        credentials: "same-origin",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch orders.");
      }

      setOrders(result.data?.orders || []);
      setTotal(result.data?.count || 0);
    } catch (error) {
      notify.error(error.message || "Unable to fetch orders.");
      setOrders([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus, notify]);

  useEffect(() => {
    const timer = setTimeout(fetchOrders, 300);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  useEffect(() => {
    setPage(1);
  }, [search, status, paymentStatus]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      setUpdatingId(orderId);

      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update order.");
      }

      notify.success("Order status updated.");
      await fetchOrders();
    } catch (error) {
      notify.error(error.message || "Unable to update order.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `/api/admin/orders/${confirmDelete.id}`,
        {
          method: "DELETE",
          credentials: "same-origin",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete order.");
      }

      setConfirmDelete(null);
      notify.success("Order deleted successfully.");
      await fetchOrders();
    } catch (error) {
      notify.error(error.message || "Unable to delete order.");
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const startRecord = total ? (page - 1) * LIMIT + 1 : 0;
  const endRecord = Math.min(page * LIMIT, total);

  return (
    <>
      <PageHeading
        eyebrow="WORKSPACE / SALES"
        title="Orders"
        description="Manage customer orders, payment status and fulfilment progress."
      />

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#e5e8df] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[#e8ebe4] bg-[#fbfcf9] px-3 lg:max-w-sm">
          <Search size={16} className="text-[#92988d]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-full border border-[#e5e8df] bg-white px-4 text-xs font-semibold outline-none"
          >
            <option value="">All order statuses</option>
            {ORDER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="h-10 rounded-full border border-[#e5e8df] bg-white px-4 text-xs font-semibold outline-none"
          >
            <option value="">All payment statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-[#e5e8df] px-4 py-2.5 text-xs font-semibold hover:bg-[#f7f8f4] disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold">All orders</p>
          <p className="mt-1 text-[10px] text-[#92988d]">
            Live order records from Supabase
          </p>
        </div>

        <span className="rounded-full bg-[#edf2e5] px-3 py-1.5 text-[10px] font-bold text-[#718d30]">
          {total} records
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e5e8df] bg-white">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <RefreshCw
              size={24}
              className="animate-spin text-[#8aa93b]"
            />
            <p className="text-sm text-[#777c73]">
              Loading orders...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf2e5] text-[#8aa93b]">
              <ShoppingBag size={22} />
            </div>
            <p className="font-semibold text-[#171c16]">
              No orders found
            </p>
            <p className="text-xs text-[#777c73]">
              Orders will appear here when customers place them.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="border-b border-[#e9ebe5] bg-[#fbfcf9]">
                <tr>
                  {[
                    "Order",
                    "Customer",
                    "Date",
                    "Amount",
                    "Payment",
                    "Order status",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[#858b80]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#eff0eb]">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-[#fbfcf9]"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[#171c16]">
                        {order.order_number || order.id.slice(0, 8)}
                      </p>
                      <p className="mt-1 text-[10px] text-[#92988d]">
                        #{order.id.slice(0, 8)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-xs font-semibold text-[#343a31]">
                        {order.customer?.full_name || "Unknown customer"}
                      </p>
                      <p className="mt-1 text-[10px] text-[#92988d]">
                        {order.customer?.phone || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-xs text-[#777c73]">
                      {formatDate(order.created_at)}
                    </td>

                    <td className="px-5 py-4 text-xs font-bold text-[#171c16]">
                      {formatCurrency(order.total_amount)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs capitalize text-[#777c73]">
                        {(order.payment_status || "unknown").replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={order.status || ""}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className="max-w-[150px] rounded-full border border-[#e5e8df] bg-white px-3 py-2 text-[10px] font-bold capitalize outline-none disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((item) => (
                          <option key={item} value={item}>
                            {item.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
           <button
  type="button"
  title="View order"
  onClick={() => router.push(`/admin/orders/${order.id}/edit`)}
  className="grid h-8 w-8 place-items-center rounded-lg border border-[#e5e8df] hover:bg-[#edf2e5]"
>
  <Eye size={14} />
</button>

                        <button
                          type="button"
                          title="Delete order"
                          onClick={() =>
                            setConfirmDelete({
                              id: order.id,
                              number: order.order_number || order.id.slice(0, 8),
                            })
                          }
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#f1dddd] text-red-500 hover:bg-red-50"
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

      {confirmDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-red-50 text-red-500">
              <Trash2 size={22} />
            </div>

            <h3 className="text-lg font-bold text-[#171c16]">
              Delete order?
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#777c73]">
              Are you sure you want to delete order{" "}
              <strong className="text-[#171c16]">
                {confirmDelete.number}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="rounded-full border border-[#e5e8df] px-5 py-2.5 text-xs font-bold text-[#343a31]"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
