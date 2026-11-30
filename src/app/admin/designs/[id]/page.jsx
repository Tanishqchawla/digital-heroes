
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Loader2,
  Image as ImageIcon,
  UserRound,
  Package,
  ShoppingBag,
  CalendarDays,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

const statusStyle = {
  draft: "bg-gray-100 text-gray-700",
  submitted: "bg-blue-100 text-blue-700",
  approved: "bg-green-100 text-green-700",
  archived: "bg-orange-100 text-orange-700",
};

export default function DesignDetailsPage() {
  const { id } = useParams();
  const notify = useNotification();

  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDesign = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/designs/${id}`, {
        cache: "no-store",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to load design");
      }

      setDesign(json.data?.design || json.data);
    } catch (error) {
      console.error("DESIGN DETAIL ERROR:", error);
      notify.error(error.message || "Unable to load design");
    } finally {
      setLoading(false);
    }
  }, [id, notify]);

  useEffect(() => {
    if (id) loadDesign();
  }, [id, loadDesign]);

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#8AA93B]" />
      </div>
    );
  }

  if (!design) {
    return (
      <div className="rounded-2xl border border-[#E6E8E1] bg-white p-10 text-center">
        <p className="text-gray-500">Design not found</p>
        <Link href="/admin/designs" className="mt-4 inline-block text-sm font-semibold text-[#617D2B]">
          Back to Designs
        </Link>
      </div>
    );
  }

  const artwork = design.artwork_url;
  const preview = design.preview_url;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/designs"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500"
          >
            <ArrowLeft size={16} /> Back to Designs
          </Link>
          <h1 className="text-2xl font-bold text-[#171C16]">
            {design.name}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Design details and linked customer information
          </p>
        </div>

        <Link
          href={`/admin/designs/${design.id}/edit`}
          className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-5 py-3 text-sm font-semibold text-white"
        >
          <Pencil size={16} /> Edit Design
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        {/* Artwork preview */}
        <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
          <h2 className="mb-4 text-lg font-bold text-[#171C16]">
            Design Preview
          </h2>

          {preview || artwork ? (
            <img
              src={preview || artwork}
              alt={design.name}
              className="max-h-[550px] w-full rounded-xl bg-[#F7F7F4] object-contain"
            />
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl bg-[#F7F7F4] text-gray-400">
              <ImageIcon size={40} />
              <p className="mt-3 text-sm">No preview image available</p>
            </div>
          )}

          {artwork && (
            <a
              href={artwork}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-sm font-semibold text-[#617D2B] underline"
            >
              Open original artwork
            </a>
          )}
        </section>

        {/* Basic details */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-4 text-lg font-bold text-[#171C16]">
              Design Information
            </h2>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500">Design Name</p>
                <p className="mt-1 text-sm font-semibold text-[#171C16]">
                  {design.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Status</p>
                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[design.status] || statusStyle.draft}`}>
                  {design.status || "draft"}
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-500">Created At</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                  <CalendarDays size={15} />
                  {design.created_at
                    ? new Date(design.created_at).toLocaleString("en-IN")
                    : "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Design ID</p>
                <p className="mt-1 break-all text-xs text-gray-600">
                  {design.id}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#171C16]">
              <UserRound size={18} /> Customer
            </h2>
            <p className="font-semibold text-[#171C16]">
              {design.customer?.full_name || "Customer not available"}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {design.customer?.phone || "No phone"}
            </p>
            {design.customer?.id && (
              <Link
                href={`/admin/customers/${design.customer.id}`}
                className="mt-3 inline-block text-sm font-semibold text-[#617D2B]"
              >
                View Customer
              </Link>
            )}
          </section>

          <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#171C16]">
              <Package size={18} /> Product
            </h2>
            <p className="font-semibold text-[#171C16]">
              {design.product?.name || "No product linked"}
            </p>
            {design.product?.id && (
              <Link
                href={`/admin/products/${design.product.id}/edit`}
                className="mt-3 inline-block text-sm font-semibold text-[#617D2B]"
              >
                View Product
              </Link>
            )}
          </section>
        </div>
      </div>

      {/* Linked order items */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#171C16]">
          <ShoppingBag size={18} /> Linked Order Items
        </h2>

        {design.order_items?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left">
              <thead className="bg-[#F7F7F4]">
                <tr className="text-xs uppercase text-gray-500">
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Item ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E8E1]">
                {design.order_items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-sm">{item.order_id}</td>
                    <td className="px-4 py-3 text-sm">{item.quantity ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{item.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-xl bg-[#F7F7F4] p-4 text-sm text-gray-500">
            No order items linked to this design yet.
          </p>
        )}
      </section>

      {/* Design JSON */}
      <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
        <h2 className="mb-3 text-lg font-bold text-[#171C16]">
          Design Data
        </h2>
        <pre className="overflow-x-auto rounded-xl bg-[#F7F7F4] p-4 text-xs text-[#30352D]">
          {JSON.stringify(design.design_data || {}, null, 2)}
        </pre>
      </section>
    </div>
  );
}
