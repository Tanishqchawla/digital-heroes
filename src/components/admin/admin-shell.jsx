
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Layers3,
  Users,
  Palette,
  BadgeCheck,
  Printer,
  CreditCard,
  ChartNoAxesCombined,
  Settings,
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
  Loader2,
} from "lucide-react";

const groups = [
  {
    label: "OVERVIEW",
    items: [["Dashboard", "/admin/dashboard", LayoutDashboard]],
  },
  {
    label: "WORKSPACE",
    items: [
      ["Orders", "/admin/orders", ShoppingBag],
      ["Products", "/admin/products", Package],
      ["Divisions", "/admin/divisions", Layers3],
      ["Customers", "/admin/customers", Users],
      ["Designs", "/admin/designs", Palette],
      ["Proof approvals", "/admin/proofs", BadgeCheck],
      ["Production", "/admin/production", Printer],
    ],
  },
  {
    label: "BUSINESS",
    items: [
      ["Payments", "/admin/payments", CreditCard],
      ["Reports", "/admin/reports", ChartNoAxesCombined],
      ["Settings", "/admin/settings", Settings],
    ],
  },
];

const getInitials = (name = "Admin User") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export function AdminShell({ children }) {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [notifications, setNotifications] = useState({
    pendingOrders: 0,
    pendingProofs: 0,
  });
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const loadHeaderData = async () => {
      try {
        const response = await fetch("/api/admin/dashboard", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || result.success === false) return;

        const data = result.data || result;

        if (active) {
          setAdmin(data.admin || null);
          setNotifications(data.notifications || {
            pendingOrders: 0,
            pendingProofs: 0,
          });
        }
      } catch (error) {
        console.error("Header data error:", error);
      }
    };

    loadHeaderData();

    return () => {
      active = false;
    };
  }, []);

  const pageName =
    groups
      .flatMap((group) => group.items)
      .find(([name, href]) => path === href || path.startsWith(`${href}/`))?.[0] ||
    "Admin console";

  const handleSearch = (event) => {
    event.preventDefault();

    const query = search.trim();
    if (!query) return;

    router.push(`/admin/orders?search=${encodeURIComponent(query)}`);
    setSearch("");
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      );

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  };

const displayName = admin?.name || "User";
const displayRole = admin?.role || "User";

  return (
    <div className="min-h-screen bg-[#f5f6f2] text-[#171c16]">
      {open && (
        <button
          aria-label="Close sidebar"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#e5e8df] bg-[#fbfcf9] transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[#e8ebe4] px-5">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#171c16] font-black text-[#d8ff67]">
              D.
            </span>
            <span className="text-sm font-black">
              DIGITAL HEROES<span className="text-[#8aa93b]">.</span>
              <small className="mt-1 block text-[9px] tracking-[.2em] text-[#92988d]">
                ADMIN STUDIO
              </small>
            </span>
          </Link>

          <button
            onClick={() => setOpen(false)}
            className="lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="border-b border-[#e8ebe4] p-4">
          <div className="flex items-center gap-3 rounded-xl border border-[#e6e9e1] bg-white p-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#eaf0dc] text-xs font-black text-[#718d30]">
              DH
            </span>
            <span>
              <b className="block text-xs">Digital Heroes Studio</b>
              <small className="text-[10px] text-[#858b80]">
                Workspace · Production
              </small>
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[9px] font-black tracking-[.18em] text-[#a0a69a]">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map(([name, href, Icon]) => {
                  const active =
                    path === href || path.startsWith(`${href}/`);

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold transition ${
                        active
                          ? "bg-[#171c16] text-white"
                          : "text-[#62695e] hover:bg-[#eef1e8]"
                      }`}
                    >
                      <Icon size={17} />
                      {name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#e8ebe4] p-4">
          <div className="rounded-2xl bg-[#eef1e8] p-4">
            <p className="text-[9px] font-black tracking-widest text-[#718d30]">
              STUDIO NOTE
            </p>
            <p className="mt-2 text-xs font-semibold">
              Good work deserves a great finish.
            </p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs text-[#777e72] transition hover:bg-[#f0f1ec] hover:text-red-600 disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LogOut size={16} />
            )}
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e5e8df] bg-[#f7f8f5]/95 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              aria-label="Open sidebar"
              className="grid h-10 w-10 place-items-center rounded-xl border border-[#e3e7de] bg-white lg:hidden"
            >
              <Menu size={19} />
            </button>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8aa93b]">
                Digital Heroes / Workspace
              </p>
              <p className="mt-1 text-sm font-bold">{pageName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <form
              onSubmit={handleSearch}
              className="hidden h-10 items-center gap-2 rounded-full border border-[#e4e8df] bg-white px-4 sm:flex"
            >
              <Search size={15} className="text-[#8a9085]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search orders..."
                className="w-32 bg-transparent text-xs outline-none placeholder:text-[#8a9085] focus:w-44"
              />
            </form>

            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-full border border-[#e4e8df] bg-white"
              >
                <Bell size={17} />
                {(notifications.pendingOrders + notifications.pendingProofs) > 0 && (
                  <i className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#d8ff67]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-[#e5e8df] bg-white p-4 shadow-xl">
                  <b className="text-sm">Notifications</b>

                  <Link
                    href="/admin/orders"
                    onClick={() => setNotificationsOpen(false)}
                    className="mt-4 flex items-center justify-between rounded-xl p-3 text-xs hover:bg-[#f5f7f1]"
                  >
                    <span>Pending orders</span>
                    <b className="text-[#718d30]">
                      {notifications.pendingOrders}
                    </b>
                  </Link>

                  <Link
                    href="/admin/proofs"
                    onClick={() => setNotificationsOpen(false)}
                    className="flex items-center justify-between rounded-xl p-3 text-xs hover:bg-[#f5f7f1]"
                  >
                    <span>Proofs awaiting review</span>
                    <b className="text-[#718d30]">
                      {notifications.pendingProofs}
                    </b>
                  </Link>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-[#e4e8df] bg-white p-1.5 pr-3"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#171c16] text-[10px] font-bold text-[#d8ff67]">
                  {getInitials(displayName)}
                </span>

                <span className="hidden text-left sm:block">
                  <b className="block max-w-[130px] truncate text-[11px]">
                    {displayName}
                  </b>
                  <small className="text-[9px] capitalize text-[#8a9085]">
                    {displayRole}
                  </small>
                </span>

                <ChevronDown size={13} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-[#e5e8df] bg-white p-3 shadow-xl">
                  <div className="border-b border-[#edf0e9] px-3 py-3">
                    <p className="text-sm font-bold">{displayName}</p>
                    <p className="mt-1 truncate text-[11px] text-[#92988d]">
                      {admin?.email || ""}
                    </p>
                  </div>

                  <Link
                    href="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold text-[#62695e] hover:bg-[#f5f7f1]"
                  >
                    <UserRound size={16} />
                    Account settings
                  </Link>

                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <LogOut size={16} />
                    {loggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9"
          onClick={() => {
            if (profileOpen) setProfileOpen(false);
            if (notificationsOpen) setNotificationsOpen(false);
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
