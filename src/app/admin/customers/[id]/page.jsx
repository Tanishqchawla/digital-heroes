
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  ShoppingBag,
  IndianRupee,
  Save,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

export default function CustomerDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const notify = useNotification();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
  });

  const loadCustomer = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/customers/${id}`, {
        cache: "no-store",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to load customer");
      }

      const data = json.data;

      setCustomer(data);
      setForm({
        full_name: data.full_name || "",
        phone: data.phone || "",
      });
    } catch (error) {
      console.error("CUSTOMER DETAIL ERROR:", error);
      notify.error(error.message || "Unable to load customer");
    } finally {
      setLoading(false);
    }
  }, [id, notify]);

  useEffect(() => {
    if (id) loadCustomer();
  }, [id, loadCustomer]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleUpdate(event) {
    event.preventDefault();

    if (!form.full_name.trim()) {
      notify.warning("Customer name is required");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`/api/admin/customers/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: form.full_name,
          phone: form.phone,
        }),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to update customer");
      }

      notify.success("Customer updated successfully");
      await loadCustomer();
      router.refresh();
    } catch (error) {
      notify.error(error.message || "Update failed");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#30352D]";

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 className="animate-spin text-[#8AA93B]" size={28} />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="rounded-2xl border border-[#E6E8E1] bg-white p-10 text-center">
        <p className="text-gray-500">Customer not found</p>
        <Link
          href="/admin/customers"
          className="mt-4 inline-block text-sm font-semibold text-[#617D2B]"
        >
          Back to Customers
        </Link>
      </div>
    );
  }

  const orders = customer.orders || [];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/customers"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to Customers
          </Link>

          <h1 className="text-2xl font-bold text-[#171C16]">
            Customer Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage customer information
          </p>
        </div>

        <button
          type="button"
          onClick={loadCustomer}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm font-semibold"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Customer summary */}
      <div className="rounded-2xl border border-[#E6E8E1] bg-white p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F3E8] text-[#617D2B]">
            <UserRound size={30} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#171C16]">
              {customer.full_name || "Unnamed Customer"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {customer.phone || "No phone number"}
            </p>
            <span className="mt-2 inline-block rounded-full bg-[#F0F3E8] px-3 py-1 text-xs font-semibold capitalize text-[#526D25]">
              {customer.role || "customer"}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <h3 className="mt-2 text-2xl font-bold text-[#171C16]">
                {customer.total_orders || 0}
              </h3>
            </div>
            <div className="rounded-xl bg-[#F0F3E8] p-3 text-[#617D2B]">
              <ShoppingBag size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Paid Amount</p>
              <h3 className="mt-2 text-2xl font-bold text-[#171C16]">
                ₹{Number(customer.total_spent || 0).toLocaleString("en-IN")}
              </h3>
            </div>
            <div className="rounded-xl bg-[#F0F3E8] p-3 text-[#617D2B]">
              <IndianRupee size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile */}
      <form
        onSubmit={handleUpdate}
        className="rounded-2xl border border-[#E6E8E1] bg-white p-5 md:p-6"
      >
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#171C16]">
            Personal Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update customer contact details
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              className={inputClass}
              value={form.full_name}
              onChange={(e) => updateField("full_name", e.target.value)}
              placeholder="Customer name"
            />
          </div>

          <div>
            <label className={labelClass}>Phone Number</label>
            <input
              className={inputClass}
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="Customer phone"
            />
          </div>

          <div>
            <label className={labelClass}>Customer ID</label>
            <input
              className={`${inputClass} bg-[#F7F7F4]`}
              value={customer.id}
              readOnly
            />
          </div>

          <div>
            <label className={labelClass}>Joined On</label>
            <input
              className={`${inputClass} bg-[#F7F7F4]`}
              value={
                customer.created_at
                  ? new Date(customer.created_at).toLocaleString("en-IN")
                  : "—"
              }
              readOnly
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={17} />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Update Customer"}
          </button>
        </div>
      </form>

      {/* Order History */}
      <section className="overflow-hidden rounded-2xl border border-[#E6E8E1] bg-white">
        <div className="border-b border-[#E6E8E1] p-5">
          <h2 className="text-lg font-bold text-[#171C16]">
            Order History
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            All orders placed by this customer
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-[#F7F7F4]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Order Number</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Order Status</th>
                <th className="px-5 py-4">Payment</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E6E8E1]">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    This customer has not placed any orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFBF8]">
                    <td className="px-5 py-4 text-sm font-semibold text-[#171C16]">
                      {order.order_number || order.id}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {order.created_at
                        ? new Date(order.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold">
                      ₹{Number(order.total_amount || 0).toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#F0F3E8] px-3 py-1 text-xs font-semibold capitalize text-[#526D25]">
                        {order.status || "—"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#F7F7F4] px-3 py-1 text-xs font-semibold capitalize text-gray-600">
                        {order.payment_status || "—"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
