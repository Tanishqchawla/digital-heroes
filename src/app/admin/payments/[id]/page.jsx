
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  Loader2,
  Save,
  CreditCard,
  UserRound,
  ShoppingBag,
  CalendarDays,
  ExternalLink,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const statuses = ["pending", "paid", "failed", "refunded"];

function formatAmount(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export default function PaymentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const notify = useNotification();

  const [payment, setPayment] = useState(null);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPayment = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/payments/${id}`, {
        cache: "no-store",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to load payment");
      }

      const data = json.data?.payment || json.data;

      setPayment(data);
      setStatus(data.status || "pending");
    } catch (error) {
      console.error("PAYMENT DETAIL ERROR:", error);
      notify.error(error.message || "Unable to load payment");
    } finally {
      setLoading(false);
    }
  }, [id, notify]);

  useEffect(() => {
    if (id) loadPayment();
  }, [id, loadPayment]);

  async function saveStatus() {
    if (!payment || saving) return;

    setSaving(true);

    try {
      const response = await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to update payment");
      }

      notify.success("Payment status updated successfully");
      await loadPayment();
      router.refresh();
    } catch (error) {
      notify.error(error.message || "Unable to update payment");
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

  if (!payment) {
    return (
      <div className="rounded-2xl border border-[#E6E8E1] bg-white p-10 text-center">
        <p className="text-gray-500">Payment not found</p>
        <Link
          href="/admin/payments"
          className="mt-4 inline-block text-sm font-semibold text-[#617D2B]"
        >
          Back to Payments
        </Link>
      </div>
    );
  }

  const amount =
    payment.amount ?? payment.total_amount ?? payment.paid_amount ?? 0;

  const reference =
    payment.transaction_id ||
    payment.payment_id ||
    payment.gateway_payment_id ||
    payment.id;

  const order = payment.order;
  const customer = payment.customer;

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  const details = [
    ["Payment ID", payment.id],
    ["Transaction Reference", reference],
    ["Payment Method", payment.payment_method || payment.method || "—"],
    ["Gateway", payment.gateway || payment.provider || "—"],
    ["Currency", payment.currency || "INR"],
    ["Created At", payment.created_at
      ? new Date(payment.created_at).toLocaleString("en-IN")
      : "—"],
    ["Updated At", payment.updated_at
      ? new Date(payment.updated_at).toLocaleString("en-IN")
      : "—"],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/payments"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500"
          >
            <ArrowLeft size={16} /> Back to Payments
          </Link>

          <h1 className="text-2xl font-bold text-[#171C16]">
            Payment Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Transaction reference: {String(reference).slice(0, 30)}
          </p>
        </div>

        <button
          type="button"
          onClick={loadPayment}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm font-semibold"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <div className="flex items-center gap-3 text-gray-500">
            <CreditCard size={19} />
            <span className="text-sm">Payment Amount</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#171C16]">
            {formatAmount(amount)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <div className="flex items-center gap-3 text-gray-500">
            <ShoppingBag size={19} />
            <span className="text-sm">Order Number</span>
          </div>
          <p className="mt-3 text-xl font-bold text-[#171C16]">
            {order?.order_number || "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <div className="flex items-center gap-3 text-gray-500">
            <CalendarDays size={19} />
            <span className="text-sm">Payment Date</span>
          </div>
          <p className="mt-3 text-base font-bold text-[#171C16]">
            {payment.created_at
              ? new Date(payment.created_at).toLocaleDateString("en-IN")
              : "—"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6">
          <h2 className="mb-5 text-lg font-bold text-[#171C16]">
            Transaction Information
          </h2>

          <div className="divide-y divide-[#E6E8E1]">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:gap-4"
              >
                <p className="text-sm text-gray-500">{label}</p>
                <p className="break-all text-sm font-semibold text-[#30352D] sm:max-w-[65%] sm:text-right">
                  {value || "—"}
                </p>
              </div>
            ))}
          </div>

          {payment.receipt_url && (
            <a
              href={payment.receipt_url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#617D2B] underline"
            >
              View Receipt <ExternalLink size={15} />
            </a>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#171C16]">
              <UserRound size={18} /> Customer Information
            </h2>

            <p className="font-semibold text-[#171C16]">
              {customer?.full_name || "Customer not available"}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {customer?.phone || "No phone"}
            </p>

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
            <h2 className="mb-4 text-lg font-bold text-[#171C16]">
              Order Information
            </h2>

            <p className="text-xs text-gray-500">Order Number</p>
            <p className="mt-1 font-semibold text-[#171C16]">
              {order?.order_number || "—"}
            </p>

            <p className="mt-3 text-xs text-gray-500">Order Total</p>
            <p className="mt-1 font-semibold text-[#171C16]">
              {formatAmount(order?.total_amount)}
            </p>

            {order?.id && (
              <Link
                href={`/admin/orders/${order.id}`}
                className="mt-3 inline-block text-sm font-semibold text-[#617D2B]"
              >
                View Order
              </Link>
            )}
          </section>

          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-2 text-lg font-bold text-[#171C16]">
              Manage Payment Status
            </h2>

            <p className="mb-4 text-xs leading-5 text-gray-500">
              This changes the admin payment record only. It does not initiate
              a gateway payment, refund or reversal.
            </p>

            <label className="mb-2 block text-sm font-semibold">
              Payment Status
            </label>

            <select
              className={inputClass}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={saveStatus}
              disabled={saving || status === payment.status}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#171C16] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Updating..." : "Update Status"}
            </button>
          </section>
        </div>
      </div>

      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
        <h2 className="mb-3 text-lg font-bold text-[#171C16]">
          Raw Payment Record
        </h2>
        <pre className="overflow-x-auto rounded-xl bg-[#F7F7F4] p-4 text-xs text-[#30352D]">
          {JSON.stringify(payment, null, 2)}
        </pre>
      </section>
    </div>
  );
}
