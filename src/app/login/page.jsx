
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  Loader2,
} from "lucide-react";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();

      // Step 1: Authenticate user
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        throw loginError;
      }

      if (!data?.user) {
        throw new Error("Unable to verify your account.");
      }

      // Step 2: Verify admin profile
      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("id, full_name, role")
          .eq("id", data.user.id)
          .maybeSingle();

      if (profileError) {
        throw new Error(
          "Unable to verify account permissions. Please try again."
        );
      }

      // Step 3: Only admins can access admin dashboard
      if (!profile || profile.role !== "admin") {
        await supabase.auth.signOut();

        throw new Error(
          "You don't have admin access. Please use an administrator account."
        );
      }

      // Step 4: Verify the session before redirecting
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error(
          "Login session could not be established. Please try again."
        );
      }

      // Step 5: Redirect to admin dashboard
      router.replace("/admin/dashboard");
      router.refresh();

    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.message || "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F7F4]">

      {/* Header */}
      <header className="border-b border-[#E6E8E1]">
        <div className="container-shell flex h-[76px] items-center justify-between">

          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#171C16] text-sm font-black text-[#D8FF67]">
              D.
            </span>

            <span className="text-sm font-black tracking-tight">
              DIGITAL HEROES
              <span className="text-[#8AA93B]">.</span>
            </span>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-[#777C73] hover:text-[#171C16]"
          >
            <ArrowLeft size={16} />
            Back to store
          </Link>

        </div>
      </header>

      {/* Main */}
      <section className="container-shell flex min-h-[calc(100vh-77px)] items-center justify-center py-12">

        <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#E6E8E1] bg-white shadow-sm lg:grid-cols-2">

          {/* Brand Panel */}
          <div className="surface-grid relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#EEF0E8] p-10 lg:flex">

            <div className="relative z-10">

              <span className="eyebrow text-[#8AA93B]">
                YOUR IDEAS. PRINT-READY.
              </span>

              <h1 className="mt-8 text-6xl font-semibold leading-[0.98] tracking-[-0.07em] text-[#171C16]">
                Make it.
                <br />
                <span className="text-[#8AA93B]">Print it.</span>
                <br />
                Own it.
              </h1>

              <p className="mt-6 max-w-xs text-sm leading-7 text-[#777C73]">
                Your creative workspace is waiting. Sign in to manage
                designs, approve proofs and track your print orders.
              </p>

            </div>

            <div className="relative z-10 rounded-2xl border border-[#E6E8E1] bg-white p-6 shadow-sm">

              <Sparkles className="text-[#8AA93B]" size={22} />

              <p className="mt-4 text-xl font-semibold tracking-tight">
                From screen to production.
              </p>

              <p className="mt-2 text-xs text-[#777C73]">
                Everything you need, in one place.
              </p>

            </div>

            <div className="pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full border-[40px] border-[#D8FF67]/30" />

          </div>

          {/* Login Form */}
          <div className="flex flex-col justify-center p-7 sm:p-12 lg:p-14">

            <div className="mb-9">

              <span className="inline-flex items-center gap-2 rounded-full border border-[#E6E8E1] bg-[#F7F7F4] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-[#8AA93B]" />

                <span className="eyebrow">
                  Admin account
                </span>
              </span>

              <h2 className="mt-7 text-4xl font-semibold tracking-[-0.06em] text-[#171C16]">
                Welcome back.
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#777C73]">
                Sign in to access your Digital Heroes workspace.
              </p>

            </div>

            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email */}
              <div>

                <label className="mb-2 block text-xs font-bold text-[#171C16]">
                  Email address
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 transition focus-within:border-[#8AA93B]">

                  <Mail size={17} className="text-[#777C73]" />

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="admin@example.com"
                    autoComplete="username"
                    autoFocus
                    required
                    disabled={loading}
                    className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A0A49C] disabled:opacity-60"
                  />

                </div>

              </div>

              {/* Password */}
              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label className="text-xs font-bold text-[#171C16]">
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#8AA93B] hover:underline"
                  >
                    Forgot password?
                  </Link>

                </div>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 transition focus-within:border-[#8AA93B]">

                  <LockKeyhole size={17} className="text-[#777C73]" />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    className="h-full w-full bg-transparent text-sm outline-none placeholder:text-[#A0A49C] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#777C73] hover:text-[#171C16]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />
                    }
                  </button>

                </div>

              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-[#171C16] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#343D2E] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Verifying account...
                  </>
                ) : (
                  <>
                    Sign in to admin
                    <ArrowRight size={17} />
                  </>
                )}

              </button>

            </form>

            <div className="mt-8 border-t border-[#E6E8E1] pt-6">

              <p className="text-center text-[11px] leading-5 text-[#A0A49C]">
                Restricted access. Only authorised Digital Heroes
                administrators can access this workspace.
              </p>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}
