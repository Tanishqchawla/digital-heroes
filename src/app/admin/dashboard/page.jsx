
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  IndianRupee,
  Users,
  BadgeCheck,
  ArrowUpRight,
  Clock3,
  Package,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { PageHeading } from "@/components/admin/page-heading";
import { DataTable } from "@/components/admin/data-table";
import { StatusPill } from "@/components/admin/status-pill";
import { useNotification } from "@/components/ui/notification-provider";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const percentage = (value) => {
  const number = Number(value || 0);
  return `${number > 0 ? "+" : ""}${number}%`;
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

const statusLabel = (value) =>
  String(value || "pending")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const notification = useNotification();

  const loadDashboard = async (isRefresh = false) => {
    try {
      isRefresh ? setRefreshing(true) : setLoading(true);

      const response = await fetch("/api/admin/dashboard", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load dashboard");
      }

      setDashboard(result.data || result);
    } catch (error) {
      notification.error(error.message || "Dashboard loading failed");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const today = new Date();
  const greeting =
    today.getHours() < 12
      ? "Good morning"
      : today.getHours() < 17
      ? "Good afternoon"
      : "Good evening";

  const dateLabel = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-[#8aa93b]" size={32} />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="rounded-2xl border border-[#e5e8df] bg-white p-8 text-center">
        <p className="font-semibold">Dashboard data unavailable</p>
        <button
          onClick={() => loadDashboard()}
          className="mt-4 rounded-xl bg-[#171c16] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const { stats, monthlyRevenue, productionStages, recentOrders } = dashboard;

  const statCards = [
    {
      label: "Total orders",
      value: stats.totalOrders,
      change: percentage(stats.orderChange),
      note: "Compared to last month",
      Icon: ShoppingBag,
    },
    {
      label: "Revenue",
      value: currency(stats.revenue),
      change: percentage(stats.revenueChange),
      note: "This month's collected revenue",
      Icon: IndianRupee,
    },
    {
      label: "Customers",
      value: stats.customers,
      change: "Live",
      note: "Registered customers",
      Icon: Users,
    },
    {
      label: "Proof approvals",
      value: stats.pendingProofs,
      change: `${stats.urgentProofs} urgent`,
      note: "Awaiting attention",
      Icon: BadgeCheck,
    },
  ];

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => Number(item.revenue || 0)),
    1
  );

  const orderRows = recentOrders.map((order) => [
    <Link
      key={`${order.id}-number`}
      href={`/admin/orders/${order.id}/edit`}
      className="font-bold text-[#718d30] hover:underline"
    >
      {order.order_number || "—"}
    </Link>,
    order.customer,
    currency(order.amount),
    <StatusPill key={`${order.id}-status`}>
      {statusLabel(order.status)}
    </StatusPill>,
    formatDate(order.created_at),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeading
          eyebrow={`OVERVIEW / ${dateLabel.toUpperCase()}`}
          title={`${greeting}, ${dashboard.admin?.name || "Admin"}.`}
          description="Here's what's happening across your print studio today."
          action="Create order"
          href="/admin/orders"
        />

        <button
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-[#e5e8df] bg-white px-4 py-2.5 text-xs font-bold text-[#52594c] hover:bg-[#f5f7f1] disabled:opacity-60"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, change, note, Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-[#e5e8df] bg-white p-5"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#777e72]">
              {label}
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#eef2e5] text-[#829f36]">
                <Icon size={17} />
              </span>
            </div>

            <p className="mt-5 text-2xl font-semibold tracking-tight text-[#171c16]">
              {value}
            </p>

            <p className="mt-1 text-[10px] font-semibold text-[#8aa93b]">
              {change}{" "}
              <span className="font-normal text-[#92988d]">{note}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_.85fr]">
        <section className="rounded-2xl border border-[#e5e8df] bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">Revenue overview</h2>
              <p className="mt-1 text-[10px] text-[#92988d]">
                Monthly collected revenue · Last 12 months
              </p>
            </div>
            <IndianRupee size={19} className="text-[#8aa93b]" />
          </div>

          <div className="mt-7 flex h-52 items-end gap-2 border-b border-l border-[#edf0e9] px-2 sm:gap-3 sm:px-3">
            {monthlyRevenue.map((item, index) => (
              <div
                key={`${item.month}-${index}`}
                className="group relative flex h-full flex-1 items-end"
                title={`${item.month}: ${currency(item.revenue)}`}
              >
                <div
                  className={`w-full rounded-t-md transition-all ${
                    index === monthlyRevenue.length - 1
                      ? "bg-[#8aa93b]"
                      : "bg-[#e7edda] group-hover:bg-[#cbd9ae]"
                  }`}
                  style={{
                    height: `${Math.max(
                      (Number(item.revenue || 0) / maxRevenue) * 100,
                      2
                    )}%`,
                  }}
                />
              </div>
            ))}
          </div>

          <div className="mt-3 flex justify-between text-[9px] text-[#a0a69a]">
            {monthlyRevenue.map((item, index) => (
              <span key={`${item.month}-label-${index}`}>{item.month}</span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-[#171c16] p-6 text-white">
          <p className="text-[10px] font-black tracking-widest text-[#d8ff67]">
            PRODUCTION PULSE
          </p>
          <h2 className="mt-2 text-xl font-semibold">Studio workflow</h2>
          <p className="mt-1 text-xs text-white/50">
            Live jobs moving through production.
          </p>

          <div className="mt-7 space-y-5">
            {productionStages.map((stage) => {
              const total = productionStages.reduce(
                (sum, item) => sum + item.count,
                0
              );

              const width = total
                ? (stage.count / total) * 100
                : 0;

              return (
                <div key={stage.key}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="text-white/70">{stage.label}</span>
                    <b>{stage.count}</b>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#d8ff67]"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            href="/admin/production"
            className="mt-8 inline-flex items-center gap-2 text-xs font-bold text-[#d8ff67]"
          >
            View production board <ArrowUpRight size={14} />
          </Link>
        </section>
      </div>

      <div className="mb-4 mt-7 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold">Recent orders</h2>
          <p className="mt-1 text-[10px] text-[#92988d]">
            Latest customer activity
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="text-xs font-bold text-[#718d30]"
        >
          View all ↗
        </Link>
      </div>

      <DataTable
        columns={["Order ID", "Customer", "Amount", "Status", "Date"]}
        rows={orderRows}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Pending orders",
            count: stats.pendingOrders,
            description: "Review incoming jobs",
            Icon: Clock3,
            href: "/admin/orders",
          },
          {
            title: "Artwork reviews",
            count: stats.pendingProofs,
            description: "Proofs need attention",
            Icon: BadgeCheck,
            href: "/admin/proofs",
          },
          {
            title: "Production jobs",
            count: productionStages.reduce(
              (sum, item) => sum + item.count,
              0
            ),
            description: "Jobs in the studio",
            Icon: Package,
            href: "/admin/production",
          },
        ].map(({ title, count, description, Icon, href }) => (
          <Link
            href={href}
            key={title}
            className="flex items-center gap-4 rounded-2xl border border-[#e5e8df] bg-white p-5 transition hover:border-[#cbd9ae]"
          >
            <Icon className="text-[#829f36]" size={21} />
            <span className="flex-1">
              <b className="block text-xs">{title}</b>
              <small className="text-[10px] text-[#92988d]">
                {description}
              </small>
            </span>
            <strong className="text-xl">{count}</strong>
          </Link>
        ))}
      </div>
    </>
  );
}
