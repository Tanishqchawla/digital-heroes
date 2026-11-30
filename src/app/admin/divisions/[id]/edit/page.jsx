
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Layers3,
  Eye,
  RefreshCw,
} from "lucide-react";

import { PageHeading } from "@/components/admin/page-heading";
import { useNotification } from "@/components/ui/notification-provider";

export default function EditDivisionPage() {
  const { id } = useParams();
  const router = useRouter();
  const notify = useNotification();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    is_active: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const generateSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  useEffect(() => {
    if (!id) return;

    const fetchDivision = async () => {
      try {
        setLoading(true);

        const response = await fetch(`/api/admin/divisions/${id}`, {
          credentials: "same-origin",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load division.");
        }

        const division = result.data?.division || result.data;

        if (!division) {
          throw new Error("Division not found.");
        }

        setForm({
          name: division.name || "",
          slug: division.slug || "",
          description: division.description || "",
          is_active: Boolean(division.is_active),
        });
      } catch (error) {
        notify.error(error.message || "Unable to load division.");
      } finally {
        setLoading(false);
      }
    };

    fetchDivision();
  }, [id]);

  const handleNameChange = (value) => {
    setForm((previous) => ({
      ...previous,
      name: value,
      slug: slugManuallyEdited
        ? previous.slug
        : generateSlug(value),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      notify.warning("Please enter a division name.");
      return;
    }

    if (!form.slug.trim()) {
      notify.warning("Please enter a division slug.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`/api/admin/divisions/${id}`, {
        method: "PUT",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
          description: form.description.trim(),
          is_active: form.is_active,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update division.");
      }

      notify.success("Division updated successfully!");

      setTimeout(() => {
        router.push("/admin/divisions");
        router.refresh();
      }, 600);
    } catch (error) {
      notify.error(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3">
        <RefreshCw size={24} className="animate-spin text-[#8aa93b]" />
        <p className="text-sm text-[#777c73]">Loading division...</p>
      </div>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="CATALOGUE / STRUCTURE / EDIT"
        title="Edit division"
        description="Update the details of this product family."
      />

      <div className="mb-6">
        <Link
          href="/admin/divisions"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#73796e] hover:text-[#171c16]"
        >
          <ArrowLeft size={15} />
          Back to divisions
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#e5e8df] bg-white p-5 sm:p-7"
        >
          <div className="mb-7 flex items-center gap-3 border-b border-[#edf0e9] pb-5">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#edf2e5] text-[#8aa93b]">
              <Layers3 size={21} />
            </div>

            <div>
              <h2 className="text-base font-bold text-[#171c16]">
                Division details
              </h2>
              <p className="mt-1 text-xs text-[#92988d]">
                Update the information for this division.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-bold text-[#343a31]">
                Division name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Labels & Stickers"
                maxLength={100}
                required
                className="h-12 w-full rounded-xl border border-[#e5e8df] bg-[#fbfcf9] px-4 text-sm outline-none focus:border-[#8aa93b] focus:ring-2 focus:ring-[#8aa93b]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#343a31]">
                URL slug *
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setForm((previous) => ({
                    ...previous,
                    slug: generateSlug(e.target.value),
                  }));
                }}
                placeholder="labels-stickers"
                maxLength={120}
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                className="h-12 w-full rounded-xl border border-[#e5e8df] bg-[#fbfcf9] px-4 font-mono text-sm outline-none focus:border-[#8aa93b] focus:ring-2 focus:ring-[#8aa93b]/10"
              />
              <p className="mt-2 text-[10px] text-[#92988d]">
                Lowercase letters, numbers and hyphens only.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#343a31]">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe what products belong to this division..."
                rows={4}
                maxLength={500}
                className="w-full resize-y rounded-xl border border-[#e5e8df] bg-[#fbfcf9] p-4 text-sm outline-none focus:border-[#8aa93b] focus:ring-2 focus:ring-[#8aa93b]/10"
              />
              <p className="mt-2 text-right text-[10px] text-[#92988d]">
                {form.description.length}/500 characters
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#e5e8df] bg-[#fbfcf9] p-4">
              <div>
                <p className="text-xs font-bold text-[#343a31]">
                  Active division
                </p>
                <p className="mt-1 text-[10px] text-[#92988d]">
                  Allow this division to appear on the storefront.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={form.is_active}
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    is_active: !previous.is_active,
                  }))
                }
                className={`relative h-6 w-11 rounded-full transition ${
                  form.is_active ? "bg-[#8aa93b]" : "bg-[#c8ccc2]"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    form.is_active ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-[#edf0e9] pt-5">
            <Link
              href="/admin/divisions"
              className="inline-flex items-center justify-center rounded-full border border-[#e5e8df] px-5 py-3 text-xs font-bold text-[#343a31] hover:bg-[#f7f8f4]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#171c16] px-6 py-3 text-xs font-bold text-white hover:bg-[#343d2e] disabled:opacity-50"
            >
              <Save size={15} />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>

        <aside className="h-fit rounded-2xl border border-[#e5e8df] bg-white p-5">
          <div className="mb-5 flex items-center gap-2">
            <Eye size={16} className="text-[#8aa93b]" />
            <h3 className="text-sm font-bold">Live preview</h3>
          </div>

          <div className="rounded-2xl border border-[#e5e8df] bg-[#f7f8f4] p-5">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-[#171c16] text-[#d8ff67]">
              <Layers3 size={21} />
            </div>

            <h3 className="text-lg font-bold text-[#171c16]">
              {form.name || "Division name"}
            </h3>

            <p className="mt-2 break-words text-xs leading-5 text-[#777c73]">
              {form.description || "Your division description will appear here."}
            </p>

            <div className="mt-5 flex items-center justify-between border-t border-[#e5e8df] pt-4">
              <span className="font-mono text-[10px] text-[#92988d]">
                /{form.slug || "division-slug"}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                  form.is_active
                    ? "bg-[#edf2e5] text-[#718d30]"
                    : "bg-[#f0f0ed] text-[#777c73]"
                }`}
              >
                {form.is_active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
