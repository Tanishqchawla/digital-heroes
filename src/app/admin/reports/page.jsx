
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  ShoppingBag,
  CreditCard,
  Package,
  RefreshCw,
  Download,
  CalendarDays,
  IndianRupee,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useNotification } from "@/components/ui/notification-provider";

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function exportCSV(report) {
  const rows = [
    ["Report", "Value"],
    ["Total Orders", report.overview.totalOrders],
    ["Paid Orders", report.overview.paidOrders],
    ["Pending Orders", report.overview.pendingOrders],
    ["Total Revenue", report.overview.totalRevenue],
    ["Average Order Value", report.overview.averageOrderValue],
    ["Total Payments", report.overview.totalPayments],
    ["Failed Payments", report.overview.failedPayments],
    [],
    ["Date", "Orders", "Revenue"],
    ...report.revenueTrend.map((item) => [
      item.date,
      item.orders,
      item.revenue,
    ]),
    [],
    ["Order Status", "Count"],
    ...report.orderStatus.map((item) => [item.name, item.value]),
    [],
    ["Payment Status", "Count"],
    ...report.paymentStatus.map((item) => [item.name, item.value]),
    [],
    ["Division", "Products"],
    ...report.productsByDivision.map((item) => [
      item.name,
      item.value,
    ]),
  ];

  const csv = rows
    .map((row) =>
      row
        .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "digital-heroes-report.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const notify = useNotification();

  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [from, setFrom] = useState(firstDay.toISOString().slice(0, 10));
  const [to, setTo] = useState(today.toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({ from, to });

      const response = await fetch(`/api/admin/reports?${params}`, {
        cache: "no-store",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message || "Unable to load reports");
      }

      setReport(json.data);
    } catch (error) {
      console.error("REPORTS PAGE ERROR:", error);
      notify.error(error.message || "Unable to load reports");
    } finally {
      setLoading(false);
    }
  }, [from, to, notify]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const overview = report?.overview;

  const cards = [
    {
      label: "Total Revenue",
      value: formatMoney(overview?.totalRevenue),
      icon: IndianRupee,
      detail: "From paid orders in selected period",
    },
    {
      label: "Total Orders",
      value: overview?.totalOrders ?? 0,
      icon: ShoppingBag,
      detail: `${overview?.paidOrders ?? 0} paid orders`,
    },
    {
      label: "Average Order Value",
      value: formatMoney(overview?.averageOrderValue),
      icon: TrendingUp,
      detail: "Average value of paid orders",
    },
    {
      label: "Total Payments",
      value: overview?.totalPayments ?? 0,
      icon: CreditCard,
      detail: `${overview?.failedPayments ?? 0} failed payments`,
    },
    {
      label: "Pending Orders",
      value: overview?.pendingOrders ?? 0,
      icon: CalendarDays,
      detail: "Orders awaiting completion",
    },
    {
      label: "Products",
      value: overview?.totalProducts ?? 0,
      icon: Package,
      detail: `${overview?.activeProducts ?? 0} active products`,
    },
  ];

  const maxRevenue = Math.max(
    1,
    ...(report?.revenueTrend || []).map((item) => item.revenue)
  );

  const maxOrders = Math.max(
    1,
    ...(report?.revenueTrend || []).map((item) => item.orders)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C16]">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor revenue, orders, payments and product performance
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadReports}
            disabled={loading}
            className="rounded-xl border border-[#E6E8E1] bg-white p-3"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onClick={() => report && exportCSV(report)}
            disabled={!report || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#171C16] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Download size={17} /> Export CSV
          </button>
        </div>
      </div>

      <section className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#E6E8E1] bg-white p-4">
        <div>
          <label className="mb-2 block text-xs font-semibold text-gray-500">
            From Date
          </label>
          <input
            type="date"
            value={from}
            max={to}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-[#E6E8E1] px-4 py-3 text-sm outline-none focus:border-[#8AA93B]"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-gray-500">
            To Date
          </label>
          <input
            type="date"
            value={to}
            min={from}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-[#E6E8E1] px-4 py-3 text-sm outline-none focus:border-[#8AA93B]"
          />
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading || !from || !to}
          className="rounded-xl bg-[#8AA93B] px-5 py-3 text-sm font-bold text-[#171C16] disabled:opacity-50"
        >
          Apply Filters
        </button>
      </section>

      {loading && !report ? (
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-16 text-center text-sm text-gray-500">
          Loading reports...
        </div>
      ) : report ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-[#E6E8E1] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">{card.label}</p>
                    <div className="rounded-xl bg-[#F0F3E8] p-3 text-[#617D2B]">
                      <Icon size={21} />
                    </div>
                  </div>

                  <p className="mt-3 text-2xl font-bold text-[#171C16]">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">{card.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-[#171C16]">Revenue Trend</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Daily paid-order revenue
                  </p>
                </div>
                <TrendingUp size={20} className="text-[#617D2B]" />
              </div>

              {report.revenueTrend.length ? (
                <div className="space-y-4">
                  <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-[#E6E8E1] pb-2">
                    {report.revenueTrend.map((item) => (
                      <div
                        key={item.date}
                        className="flex h-full min-w-7 flex-1 flex-col items-center justify-end gap-2"
                        title={`${item.date}: ${formatMoney(item.revenue)}`}
                      >
                        <div className="flex h-full w-full items-end">
                          <div
                            className="w-full rounded-t-md bg-[#8AA93B] transition-all"
                            style={{
                              height: `${Math.max(3, (item.revenue / maxRevenue) * 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-gray-500">
                          {new Date(`${item.date}T00:00:00`).getDate()}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{report.revenueTrend[0]?.date}</span>
                    <span>{report.revenueTrend.at(-1)?.date}</span>
                  </div>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-gray-400">
                  No revenue data for this period
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
              <h2 className="font-bold text-[#171C16]">Order Status Breakdown</h2>
              <p className="mt-1 text-xs text-gray-500">
                Orders grouped by current status
              </p>

              <div className="mt-6 space-y-5">
                {report.orderStatus.length ? (
                  report.orderStatus.map((item) => (
                    <div key={item.name}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="capitalize text-gray-600">
                          {item.name.replaceAll("_", " ")}
                        </span>
                        <span className="font-bold text-[#171C16]">
                          {item.value}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#F0F1EC]">
                        <div
                          className="h-full rounded-full bg-[#8AA93B]"
                          style={{
                            width: `${(item.value / Math.max(1, overview.totalOrders)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="py-10 text-center text-sm text-gray-400">
                    No order data
                  </p>
                )}
              </div>
            </section>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
              <h2 className="font-bold text-[#171C16]">Payment Overview</h2>
              <p className="mt-1 text-xs text-gray-500">
                Transactions by payment status
              </p>

              <div className="mt-5 space-y-4">
                {report.paymentStatus.length ? (
                  report.paymentStatus.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl bg-[#F7F7F4] p-4"
                    >
                      <div className="flex items-center gap-3">
                        {item.name === "paid" ? (
                          <CheckCircle2 className="text-green-600" size={20} />
                        ) : item.name === "failed" ? (
                          <XCircle className="text-red-500" size={20} />
                        ) : (
                          <CreditCard className="text-gray-500" size={20} />
                        )}
                        <span className="text-sm capitalize text-gray-600">
                          {item.name.replaceAll("_", " ")}
                        </span>
                      </div>
                      <span className="font-bold text-[#171C16]">
                        {item.value}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-10 text-center text-sm text-gray-400">
                    No payment data
                  </p>
                )}
              </div>

              <div className="mt-5 border-t border-[#E6E8E1] pt-4">
                <p className="text-xs text-gray-500">Successful Payment Amount</p>
                <p className="mt-1 text-xl font-bold text-[#171C16]">
                  {formatMoney(overview.paymentRevenue)}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-[#E6E8E1] bg-white p-5">
              <h2 className="font-bold text-[#171C16]">Products by Division</h2>
              <p className="mt-1 text-xs text-gray-500">
                Product catalogue distribution
              </p>

              <div className="mt-5 space-y-4">
                {report.productsByDivision.length ? (
                  report.productsByDivision.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-[#E6E8E1] p-4"
                    >
                      <span className="text-sm font-medium text-[#30352D]">
                        {item.name}
                      </span>
                      <span className="rounded-full bg-[#F0F3E8] px-3 py-1 text-sm font-bold text-[#526D25]">
                        {item.value} products
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-10 text-center text-sm text-gray-400">
                    No product data
                  </p>
                )}
              </div>
            </section>
          </div>

          <section className="overflow-hidden rounded-2xl border border-[#E6E8E1] bg-white">
            <div className="border-b border-[#E6E8E1] p-5">
              <h2 className="font-bold text-[#171C16]">Recent Orders</h2>
              <p className="mt-1 text-xs text-gray-500">
                Latest orders within selected date range
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-[#F7F7F4]">
                  <tr className="text-xs uppercase text-gray-500">
                    <th className="px-5 py-4">Order Number</th>
                    <th className="px-5 py-4">Order Status</th>
                    <th className="px-5 py-4">Payment Status</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E6E8E1]">
                  {report.recentOrders.length ? (
                    report.recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="px-5 py-4 text-sm font-semibold">
                          {order.order_number || "—"}
                        </td>
                        <td className="px-5 py-4 text-sm capitalize">
                          {order.status || "—"}
                        </td>
                        <td className="px-5 py-4 text-sm capitalize">
                          {order.payment_status || "—"}
                        </td>
                        <td className="px-5 py-4 text-sm font-bold">
                          {formatMoney(order.total_amount)}
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-500">
                          {order.created_at
                            ? new Date(order.created_at).toLocaleDateString("en-IN")
                            : "—"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-5 py-10 text-center text-sm text-gray-400">
                        No orders found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <div className="rounded-2xl border border-[#E6E8E1] bg-white p-12 text-center text-sm text-gray-500">
          No report data available
        </div>
      )}
    </div>
  );
}
