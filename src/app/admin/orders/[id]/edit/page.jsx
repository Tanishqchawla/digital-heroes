
    "use client";

    import { useCallback, useEffect, useState } from "react";
    import { useParams } from "next/navigation";
    import Link from "next/link";
    import {
    ArrowLeft,
    RefreshCw,
    Printer,
    Package,
    UserRound,
    CreditCard,
    MapPin,
    FileText,
    Save,
    } from "lucide-react";

    import { PageHeading } from "@/components/admin/page-heading";
    import { useNotification } from "@/components/ui/notification-provider";

    const STATUSES = [
    "quote",
    "order",
    "artwork",
    "proof",
    "production",
    "completed",
    "cancelled",
    ];

    const money = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
    }).format(Number(value) || 0);

    function DetailRow({ label, value }) {
    if (value === null || value === undefined || value === "") return null;

    return (
        <div className="flex flex-col gap-1 border-b border-[#edf0e9] py-3 last:border-0 sm:flex-row sm:justify-between">
        <span className="text-xs text-[#92988d]">{label}</span>
        <span className="break-words text-xs font-semibold text-[#343a31] sm:max-w-[65%] sm:text-right">
            {typeof value === "object"
            ? JSON.stringify(value)
            : String(value)}
        </span>
        </div>
    );
    }

    function Section({ icon: Icon, title, children }) {
    return (
        <section className="rounded-2xl border border-[#e5e8df] bg-white p-5">
        <div className="mb-5 flex items-center gap-3 border-b border-[#edf0e9] pb-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf2e5] text-[#8aa93b]">
            <Icon size={19} />
            </div>
            <h2 className="text-sm font-bold text-[#171c16]">{title}</h2>
        </div>
        {children}
        </section>
    );
    }

    export default function OrderDetailsPage() {
    const { id } = useParams();
    const notify = useNotification();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [status, setStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");
    const [notes, setNotes] = useState("");
    const [shippingAddress, setShippingAddress] = useState("");

    const fetchOrder = useCallback(async () => {
        try {
        setLoading(true);

        const response = await fetch(`/api/admin/orders/${id}`, {
            credentials: "same-origin",
            cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to load order.");
        }

        const data = result.data?.order || result.data;

        setOrder(data);
        setStatus(data.status || "");
        setPaymentStatus(data.payment_status || "");
        setNotes(data.notes || "");

        const address = data.shipping_address;
        setShippingAddress(
            typeof address === "string"
            ? address
            : address
                ? JSON.stringify(address, null, 2)
                : ""
        );
        } catch (error) {
        notify.error(error.message || "Unable to load order.");
        } finally {
        setLoading(false);
        }
    }, [id, notify]);

    useEffect(() => {
        if (id) fetchOrder();
    }, [id, fetchOrder]);

    const saveChanges = async () => {
        try {
        setSaving(true);

        let address = shippingAddress;

        try {
            address = shippingAddress.trim()
            ? JSON.parse(shippingAddress)
            : null;
        } catch {
            // Keep plain-text addresses as text.
        }

        const response = await fetch(`/api/admin/orders/${id}`, {
            method: "PATCH",
            credentials: "same-origin",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify({
            status,
            payment_status: paymentStatus,
            notes,
            shipping_address: address,
            }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to update order.");
        }

        notify.success("Order updated successfully.");
        await fetchOrder();
        } catch (error) {
        notify.error(error.message || "Unable to update order.");
        } finally {
        setSaving(false);
        }
    };

    const printInvoice = () => window.print();

    if (loading) {
        return (
        <div className="flex min-h-64 items-center justify-center gap-3">
            <RefreshCw className="animate-spin text-[#8aa93b]" size={22} />
            <span className="text-sm text-[#777c73]">Loading order...</span>
        </div>
        );
    }

    if (!order) {
        return (
        <div className="rounded-2xl border border-[#e5e8df] bg-white p-10 text-center">
            <p className="font-semibold text-[#171c16]">Order not found</p>
            <Link
            href="/admin/orders"
            className="mt-4 inline-block text-sm font-semibold text-[#718d30]"
            >
            Back to orders
            </Link>
        </div>
        );
    }

    const customer = order.customer || {};
    const items = order.items || [];
    const payments = order.payments || [];

    return (
        <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#73796e] hover:text-[#171c16]"
            >
            <ArrowLeft size={15} />
            Back to orders
            </Link>

            <button
            onClick={printInvoice}
            className="inline-flex items-center gap-2 rounded-full border border-[#e5e8df] bg-white px-5 py-2.5 text-xs font-bold hover:bg-[#f7f8f4]"
            >
            <Printer size={15} />
            Print invoice
            </button>
        </div>

        <PageHeading
            eyebrow="WORKSPACE / ORDERS / DETAILS"
            title={`Order ${order.order_number || order.id.slice(0, 8)}`}
            description={`Placed on ${new Date(order.created_at).toLocaleString("en-IN")}`}
        />

        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
            <div className="space-y-6">
            <Section icon={Package} title="Ordered products">
                {items.length ? (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] text-left">
                    <thead>
                        <tr className="border-b border-[#edf0e9] text-[10px] uppercase text-[#92988d]">
                        <th className="pb-3">Product</th>
                        <th className="pb-3">Quantity</th>
                        <th className="pb-3">Unit price</th>
                        <th className="pb-3 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#edf0e9]">
                        {items.map((item) => {
                        const quantity = Number(item.quantity ?? 1);
                        const price = Number(
                            item.unit_price ?? item.price ?? 0
                        );
                        const total =
                            item.total_price ?? item.line_total ?? quantity * price;

                        return (
                            <tr key={item.id}>
                            <td className="py-4">
                                <p className="text-xs font-bold text-[#171c16]">
                                {item.product?.name || "Product"}
                                </p>
                                <p className="mt-1 text-[10px] text-[#92988d]">
                                {item.design?.name || ""}
                                </p>
                            </td>
                            <td className="py-4 text-xs">{quantity}</td>
                            <td className="py-4 text-xs">{money(price)}</td>
                            <td className="py-4 text-right text-xs font-bold">
                                {money(total)}
                            </td>
                            </tr>
                        );
                        })}
                    </tbody>
                    </table>
                </div>
                ) : (
                <p className="text-xs text-[#92988d]">No order items found.</p>
                )}
            </Section>

            <Section icon={UserRound} title="Customer information">
                <DetailRow label="Customer name" value={customer.full_name} />
                <DetailRow label="Phone" value={customer.phone} />
                <DetailRow label="Customer ID" value={order.customer_id} />
            </Section>

            <Section icon={CreditCard} title="Payment information">
                {payments.length ? (
                payments.map((payment) => (
                    <div
                    key={payment.id}
                    className="mb-3 rounded-xl border border-[#edf0e9] p-4 last:mb-0"
                    >
                    {Object.entries(payment).map(([key, value]) => (
                        <DetailRow
                        key={key}
                        label={key.replaceAll("_", " ")}
                        value={value}
                        />
                    ))}
                    </div>
                ))
                ) : (
                <p className="text-xs text-[#92988d]">
                    No payment records found.
                </p>
                )}
            </Section>

            <Section icon={MapPin} title="Shipping address">
                <textarea
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                rows={5}
                className="w-full rounded-xl border border-[#e5e8df] bg-[#fbfcf9] p-3 text-xs outline-none focus:border-[#8aa93b]"
                placeholder="Shipping address..."
                />
            </Section>

            <Section icon={FileText} title="Order notes">
                <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full rounded-xl border border-[#e5e8df] bg-[#fbfcf9] p-3 text-xs outline-none focus:border-[#8aa93b]"
                placeholder="Internal order notes..."
                />
            </Section>
            </div>

            <aside className="h-fit space-y-6">
            <Section icon={Package} title="Order status">
                <label className="mb-2 block text-xs font-semibold">
                Fulfilment status
                </label>

                <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mb-5 h-11 w-full rounded-xl border border-[#e5e8df] bg-[#fbfcf9] px-3 text-xs capitalize outline-none"
                >
                {STATUSES.map((item) => (
                    <option key={item} value={item}>
                    {item}
                    </option>
                ))}
                </select>

                <label className="mb-2 block text-xs font-semibold">
                Payment status
                </label>

                <input
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                placeholder="Payment status"
                className="h-11 w-full rounded-xl border border-[#e5e8df] bg-[#fbfcf9] px-3 text-xs outline-none"
                />

                <button
                onClick={saveChanges}
                disabled={saving}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171c16] px-5 py-3 text-xs font-bold text-white hover:bg-[#343d2e] disabled:opacity-50"
                >
                <Save size={15} />
                {saving ? "Saving..." : "Save changes"}
                </button>
            </Section>

            <Section icon={CreditCard} title="Order summary">
                <DetailRow label="Subtotal" value={money(order.subtotal)} />
                <DetailRow label="Discount" value={money(order.discount)} />
                <DetailRow label="Tax" value={money(order.tax)} />
                <div className="mt-3 border-t border-[#edf0e9] pt-4">
                <DetailRow
                    label="Total amount"
                    value={money(order.total_amount)}
                />
                </div>
            </Section>

            <Section icon={FileText} title="Order information">
                <DetailRow label="Order number" value={order.order_number} />
                <DetailRow label="Order ID" value={order.id} />
                <DetailRow label="Created" value={order.created_at} />
                <DetailRow label="Updated" value={order.updated_at} />
            </Section>
            </aside>
        </div>

        <style jsx global>{`
            @media print {
            body {
                background: white !important;
            }
            aside {
                break-inside: avoid;
            }
            button,
            a {
                display: none !important;
            }
            main {
                padding: 0 !important;
            }
            }
        `}</style>
        </div>
    );
    }
