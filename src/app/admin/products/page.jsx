
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Package,
  Plus,
  Pencil,
  Trash2,
  Layers3,
} from "lucide-react";

import { PageHeading } from "@/components/admin/page-heading";
import { useNotification } from "@/components/ui/notification-provider";

const LIMIT = 10;

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export default function ProductsPage() {
  const notify = useNotification();

  const [products, setProducts] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [search, setSearch] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchDivisions = useCallback(async () => {
    try {
      const response = await fetch(
        "/api/admin/products?resource=divisions",
        { credentials: "same-origin", cache: "no-store" }
      );
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load divisions.");
      }

      setDivisions(result.data?.divisions || []);
    } catch (error) {
      notify.error(error.message);
    }
  }, [notify]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      });

      if (search.trim()) params.set("search", search.trim());
      if (divisionId) params.set("division_id", divisionId);
      if (status) params.set("status", status);

      const response = await fetch(`/api/admin/products?${params}`, {
        credentials: "same-origin",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load products.");
      }

      setProducts(result.data?.products || []);
      setTotal(result.data?.count || 0);
    } catch (error) {
      notify.error(error.message || "Unable to load products.");
      setProducts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, divisionId, status, notify]);

  useEffect(() => {
    fetchDivisions();
  }, [fetchDivisions]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  useEffect(() => {
    setPage(1);
  }, [search, divisionId, status]);

  const handleDelete = async () => {
    if (!confirmDelete) return;

    try {
      setDeletingId(confirmDelete.id);

      const response = await fetch(
        `/api/admin/products/${confirmDelete.id}`,
        {
          method: "DELETE",
          credentials: "same-origin",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete product.");
      }

      setConfirmDelete(null);
      notify.success("Product deleted successfully.");
      await fetchProducts();
    } catch (error) {
      notify.error(error.message || "Unable to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const start = total ? (page - 1) * LIMIT + 1 : 0;
  const end = Math.min(page * LIMIT, total);

  return (
    <>
      <PageHeading
        eyebrow="CATALOGUE / INVENTORY"
        title="Products"
        description="Manage your products, pricing and catalogue visibility."
      />

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#e5e8df] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-[#e8ebe4] bg-[#fbfcf9] px-3 lg:max-w-sm">
          <Search size={16} className="text-[#92988d]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={divisionId}
            onChange={(e) => setDivisionId(e.target.value)}
            className="h-10 rounded-full border border-[#e5e8df] bg-white px-4 text-xs font-semibold outline-none"
          >
            <option value="">All divisions</option>
            {divisions.map((division) => (
              <option key={division.id} value={division.id}>
                {division.name}
              </option>
            ))}
          </select>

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
            onClick={fetchProducts}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-[#e5e8df] px-4 py-2.5 text-xs font-semibold hover:bg-[#f7f8f4]"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#171c16] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#343d2e]"
          >
            <Plus size={15} />
            Add product
          </Link>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-[#171c16]">All products</p>
          <p className="mt-1 text-[10px] text-[#92988d]">
            Live product records from Supabase
          </p>
        </div>
        <span className="rounded-full bg-[#edf2e5] px-3 py-1.5 text-[10px] font-bold text-[#718d30]">
          {total} products
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e5e8df] bg-white">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <RefreshCw size={24} className="animate-spin text-[#8aa93b]" />
            <p className="text-sm text-[#777c73]">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf2e5] text-[#8aa93b]">
              <Package size={22} />
            </div>
            <p className="font-semibold text-[#171c16]">No products found</p>
            <p className="text-xs text-[#777c73]">
              Add your first product to get started.
            </p>
            <Link
              href="/admin/products/new"
              className="mt-2 rounded-full bg-[#171c16] px-5 py-2.5 text-xs font-bold text-white"
            >
              Add product
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-[#e9ebe5] bg-[#fbfcf9]">
                <tr>
                  {["Product", "Division", "Base price", "Status", "Actions"].map(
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
                {products.map((product) => (
                  <tr key={product.id} className="transition hover:bg-[#fbfcf9]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f0f2eb] text-[#8aa93b]">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package size={19} />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#171c16]">
                            {product.name}
                          </p>
                          <p className="mt-1 text-[10px] text-[#92988d]">
                            /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-xs text-[#62695e]">
                        <Layers3 size={14} className="text-[#8aa93b]" />
                        {product.division?.name || "Unassigned"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs font-bold text-[#171c16]">
                      {formatPrice(product.base_price)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                          product.is_active
                            ? "bg-[#edf2e5] text-[#718d30]"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          title="Edit product"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-[#e5e8df] hover:bg-[#edf2e5]"
                        >
                          <Pencil size={14} />
                        </Link>

                        <button
                          type="button"
                          title="Delete product"
                          onClick={() =>
                            setConfirmDelete({
                              id: product.id,
                              name: product.name,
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
        <span>Showing {start}–{end} of {total} products</span>

        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-[#e5e8df] bg-white px-3 py-2 disabled:opacity-40"
          >
            <ChevronLeft size={14} />
          </button>

          <span className="rounded-lg bg-[#171c16] px-3 py-2 font-bold text-white">
            {page} / {totalPages}
          </span>

          <button
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-[#e5e8df] bg-white px-3 py-2 disabled:opacity-40"
          >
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
              Delete product?
            </h3>

            <p className="mt-2 text-sm text-[#777c73]">
              Are you sure you want to delete{" "}
              <strong>{confirmDelete.name}</strong>?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deletingId !== null}
                className="rounded-full border border-[#e5e8df] px-5 py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deletingId !== null}
                className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {deletingId ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
