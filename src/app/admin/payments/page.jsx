
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  CheckCircle2,
  Clock3,
  XCircle,
  IndianRupee,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const statusClasses = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-green-100 text-green-800",
  completed: "bg-green-100 text-green-800",
  success: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-purple-100 text-purple-700",
};

function amountOf(payment) {
  return Number(
    payment.amount ??
    payment.total_amount ??
    payment.paid_amount ??
    0
  );
}

function formatAmount(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function paymentReference(payment) {
  return (
    payment.transaction_id ||
    payment.payment_id ||
    payment.gateway_payment_id ||
    payment.id
  );
}

export default function PaymentsPage() {
  const notify = useNotification();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const loadPayments = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(`/api/admin/payments?${params}`, {
        cache: "no-store",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to load payments");
      }

      setPayments(json.data?.payments || []);
      setPagination(
        json.data?.pagination || { total: 0, totalPages: 0 }
      );
    } catch (error) {
      console.error("PAYMENTS LIST ERROR:", error);
      notify.error(error.message || "Unable to load payments");
    } finally {
      setLoading(false);
    }
  }, [search, status, page, notify]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const totalAmount = payments
    .filter((p) => ["paid", "completed", "success"].includes(
      String(p.status || "").toLowerCase()
    ))
    .reduce((sum, payment) => sum + amountOf(payment), 0);

  const pendingCount = payments.filter(
    (p) => String(p.status).toLowerCase() === "pending"
  ).length;

  const failedCount = payments.filter(
    (p) => String(p.status).toLowerCase() === "failed"
  ).length;

  const inputClass =
    "rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C16]">Payments</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track transactions, payment status and customer collections
          </p>
        </div>

        <button
          type="button"
          onClick={loadPayments}
          disabled={loading}
          className="rounded-xl border border-[#E6E8E1] bg-white p-3"
          title="Refresh payments"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Transactions",
            value: pagination.total,
            icon: CreditCard,
          },
          {
            label: "Successful Amount (This Page)",
            value: formatAmount(totalAmount),
            icon: IndianRupee,
          },
          {
            label: "Pending (This Page)",
            value: pendingCount,
            icon: Clock3,
          },
          {
            label: "Failed (This Page)",
            value: failedCount,
            icon: XCircle,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E6E8E1] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <p className="mt-2 text-xl font-bold text-[#171C16]">
                    {item.value}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F0F3E8] p-3 text-[#617D2B]">
                  <Icon size={21} />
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
            placeholder="Search transaction, order or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className={inputClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Payment Statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E6E8E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-[#F7F7F4]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Transaction</th>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Payment Method</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E6E8E1]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-sm text-gray-500">
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-sm text-gray-500">
                    No payments found
                  </td>
                </tr>
              ) : (
                payments.map((payment) => {
                  const paymentStatus = String(payment.status || "pending").toLowerCase();

                  return (
                    <tr key={payment.id} className="hover:bg-[#FAFBF8]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#171C16]">
                          {String(paymentReference(payment)).slice(0, 18)}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          ID: {String(payment.id).slice(0, 8)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#30352D]">
                        {payment.order?.order_number || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[#30352D]">
                          {payment.customer?.full_name || "—"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {payment.customer?.phone || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {payment.payment_method || payment.method || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm font-bold text-[#171C16]">
                        {formatAmount(amountOf(payment))}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusClasses[paymentStatus] || "bg-gray-100 text-gray-700"
                        }`}>
                          {paymentStatus.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {payment.created_at
                          ? new Date(payment.created_at).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/payments/${payment.id}`}
                          title="View payment"
                          className="inline-flex rounded-lg border border-[#E6E8E1] p-2 hover:bg-[#F0F3E8]"
                        >
                          <Eye size={16} />
                        </Link>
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
            Showing {payments.length ? (page - 1) * 10 + 1 : 0}
            {" - "}
            {(page - 1) * 10 + payments.length} of {pagination.total} payments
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
    </div>
  );
}
