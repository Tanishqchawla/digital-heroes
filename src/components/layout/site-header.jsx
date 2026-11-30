
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Menu,
  Search,
  X,
  Package,
  Layers,
  Images,
  LogIn,
  UserRound,
} from "lucide-react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const mobileLinks = [
    {
      label: "Products",
      href: "/#divisions",
      icon: Package,
    },
    {
      label: "How it works",
      href: "/#how-it-works",
      icon: Layers,
    },
    {
      label: "Our work",
      href: "/#divisions",
      icon: Images,
    },
    {
      label: "Sign in",
      href: "/login",
      icon: LogIn,
    },
    {
      label: "Create account",
      href: "/signup",
      icon: UserRound,
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#e6e8e1] bg-[#f7f7f4]/95 backdrop-blur-xl">

      <div className="container-shell relative flex h-[76px] items-center justify-between">

        {/* BRAND LOGO */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#171c16] text-sm font-black text-[#d8ff67]">
            D.
          </span>

          <span className="text-sm font-black tracking-[-.04em]">
            DIGITAL HEROES
            <span className="text-[#8aa93b]">.</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/#divisions"
            className="text-xs font-semibold text-[#555c52] transition hover:text-[#8aa93b]"
          >
            Products
          </Link>

          <Link
            href="/#how-it-works"
            className="text-xs font-semibold text-[#555c52] transition hover:text-[#8aa93b]"
          >
            How it works
          </Link>

          <Link
            href="/#divisions"
            className="text-xs font-semibold text-[#555c52] transition hover:text-[#8aa93b]"
          >
            Our work
          </Link>
        </nav>

        {/* DESKTOP + MOBILE ACTIONS */}
        <div className="flex shrink-0 items-center gap-2">

          {/* SEARCH */}
          <Link
            href="/products"
            aria-label="Browse products"
            className="hidden h-10 w-10 place-items-center rounded-full transition hover:bg-white sm:grid"
          >
            <Search size={18} />
          </Link>

          {/* SIGN IN - DESKTOP */}
          <Link
            href="/login"
            className="hidden rounded-full border border-[#dfe3d7] px-5 py-3 text-xs font-bold transition hover:border-[#171c16] hover:bg-white sm:inline-flex"
          >
            Sign in
          </Link>

          {/* START PROJECT */}
          <Link
            href="/#divisions"
            className="inline-flex items-center gap-2 rounded-full bg-[#d8ff67] px-4 py-3 text-xs font-bold text-[#171c16] transition hover:bg-[#c8f34e] sm:px-5"
          >
            <span className="hidden xs:inline">Start a project</span>
            <span className="xs:hidden">Start project</span>
            <ArrowUpRight size={15} />
          </Link>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className={`grid h-11 w-11 place-items-center rounded-full border transition-all md:hidden ${
              menuOpen
                ? "border-[#171c16] bg-[#171c16] text-white"
                : "border-[#e6e8e1] bg-transparent text-[#171c16] hover:bg-white"
            }`}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* MOBILE MENU */}
        {menuOpen && (
          <>
            {/* BACKDROP */}
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMenu}
              className="fixed inset-0 z-40 bg-[#171c16]/20 md:hidden"
            />

            {/* DROPDOWN */}
            <div
              id="mobile-navigation"
              className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 mx-1 overflow-hidden rounded-[24px] border border-[#e6e8e1] bg-[#f7f7f4] p-4 shadow-[0_20px_60px_rgba(0,0,0,.12)] md:hidden"
            >

              <div className="flex items-center justify-between px-3 py-3">
                <div>
                  <p className="eyebrow text-[#8aa93b]">
                    Digital Heroes
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#171c16]">
                    Explore the platform
                  </p>
                </div>

                <span className="rounded-full bg-[#e9eddf] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#718d30]">
                  Menu / 01
                </span>
              </div>

              <div className="my-2 h-px bg-[#e6e8e1]" />

              {/* NAVIGATION LINKS */}
              <nav className="space-y-1">
                {mobileLinks.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    onClick={closeMenu}
                    className="group flex items-center justify-between rounded-xl px-4 py-4 text-sm font-semibold text-[#171c16] transition hover:bg-[#e9eddf]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-[#8aa93b] transition group-hover:bg-[#d8ff67]">
                        <Icon size={17} />
                      </span>

                      {label}
                    </span>

                    <ArrowUpRight
                      size={16}
                      className="text-[#a0a49c] transition group-hover:text-[#171c16]"
                    />
                  </Link>
                ))}
              </nav>

              {/* BOTTOM CTA */}
              <div className="mt-4 rounded-2xl bg-[#171c16] p-4">
                <p className="text-xs font-medium text-[#aeb5a5]">
                  YOUR IDEAS. PRINT-READY.
                </p>

                <p className="mt-2 text-lg font-semibold text-white">
                  Ready to make something?
                </p>

                <Link
                  href="/#divisions"
                  onClick={closeMenu}
                  className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#d8ff67] px-5 py-3.5 text-sm font-bold text-[#171c16] transition hover:bg-white"
                >
                  Start a project
                  <ArrowUpRight size={17} />
                </Link>
              </div>

              <p className="mt-4 text-center text-[10px] font-medium uppercase tracking-widest text-[#a0a49c]">
                Make it. Print it. Own it.
              </p>
            </div>
          </>
        )}

      </div>
    </header>
  );
}
  