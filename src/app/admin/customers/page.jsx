
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Eye,
  Users,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

export default function CustomersPage() {
  const notify = useNotification();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
    limit: 10,
  });

  const loadCustomers = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        search,
        role,
        page: String(page),
        limit: "10",
      });

      const response = await fetch(
        `/api/admin/customers?${params.toString()}`,
        { cache: "no-store" }
      );

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to load customers");
      }

      const result = json.data || {};

      setCustomers(Array.isArray(result.customers) ? result.customers : []);
      setPagination(
        result.pagination || {
          page: 1,
          total: 0,
          totalPages: 0,
          limit: 10,
        }
      );
    } catch (error) {
      console.error("CUSTOMERS LIST ERROR:", error);
      notify.error(error.message || "Unable to load customers");
    } finally {
      setLoading(false);
    }
  }, [search, role, page, notify]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    setPage(1);
  }, [search, role]);

  const inputClass =
    "rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#8AA93B]";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C16]">
            Customers
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer profiles and view their order history
          </p>
        </div>

        <button
          type="button"
          onClick={loadCustomers}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E6E8E1] bg-white px-4 py-3 text-sm font-semibold text-[#30352D] hover:bg-[#F7F7F4]"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Customers</p>
              <h2 className="mt-2 text-2xl font-bold text-[#171C16]">
                {pagination.total}
              </h2>
            </div>
            <div className="rounded-xl bg-[#F0F3E8] p-3 text-[#617D2B]">
              <Users size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Customers on This Page</p>
              <h2 className="mt-2 text-2xl font-bold text-[#171C16]">
                {customers.length}
              </h2>
            </div>
            <div className="rounded-xl bg-[#F0F3E8] p-3 text-[#617D2B]">
              <ShoppingBag size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6E8E1] bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            className={`${inputClass} w-full pl-11`}
            placeholder="Search by customer name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className={inputClass}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E6E8E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F7F7F4]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Total Orders</th>
                <th className="px-5 py-4">Joined</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E6E8E1]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-sm text-gray-500">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-sm text-gray-500">
                    No customers found
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#FAFBF8]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0F3E8] text-sm font-bold text-[#617D2B]">
                          {(customer.full_name || "C")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-[#171C16]">
                            {customer.full_name || "Unnamed Customer"}
                          </p>
                          <p className="max-w-[190px] truncate text-xs text-gray-400">
                            {customer.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {customer.phone || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#F0F3E8] px-3 py-1 text-xs font-semibold capitalize text-[#526D25]">
                        {customer.role || "customer"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#30352D]">
                      {customer.total_orders || 0}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {customer.created_at
                        ? new Date(customer.created_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#E6E8E1] px-3 py-2 text-sm font-semibold text-[#30352D] hover:bg-[#F0F3E8]"
                      >
                        <Eye size={16} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E8E1] px-5 py-4">
          <p className="text-sm text-gray-500">
            Showing {customers.length ? (page - 1) * 10 + 1 : 0}
            {" - "}
            {(page - 1) * 10 + customers.length}
            {" of "}
            {pagination.total} customers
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

            <span className="px-2 text-sm text-gray-600">
              {page} / {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              disabled={
                loading ||
                page >= pagination.totalPages ||
                pagination.totalPages === 0
              }
              onClick={() => setPage((prev) => prev + 1)}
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
