
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  UserRound,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    if (!accepted) {
      setError("Please accept the Terms and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.full_name.trim(),
          },
        },
      });

      if (error) throw error;

     if (!data.user) {
  throw new Error("Signup failed. Please try again.");
}

// Email confirmation disabled in Supabase settings
if (!data.session) {
  throw new Error(
    "Signup is pending confirmation. Check Supabase email settings."
  );
}

// Sign out because we want the customer to log in manually
const { error: signOutError } = await supabase.auth.signOut();

if (signOutError) throw signOutError;

router.replace("/login?registered=1");
router.refresh();
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-12 w-full bg-transparent text-sm outline-none placeholder:text-[#A0A49C]";

  return (
    <main className="min-h-screen bg-[#F7F7F4]">
      <header className="border-b border-[#E6E8E1]">
        <div className="container-shell flex h-[76px] items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#171C16] text-sm font-black text-[#D8FF67]">
              D.
            </span>
            <span className="text-sm font-black">
              DIGITAL HEROES<span className="text-[#8AA93B]">.</span>
            </span>
          </Link>

          <Link href="/login" className="flex items-center gap-2 text-sm font-semibold text-[#777C73]">
            <ArrowLeft size={16} />
            Sign in
          </Link>
        </div>
      </header>

      <section className="container-shell flex justify-center py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#E6E8E1] bg-white shadow-sm lg:grid-cols-2">

          <div className="surface-grid relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-[#EEF0E8] p-10 lg:flex">
            <div className="relative z-10">
              <span className="eyebrow text-[#8AA93B]">
                START CREATING
              </span>

              <h1 className="mt-8 text-6xl font-semibold leading-[0.98] tracking-[-0.07em] text-[#171C16]">
                Your ideas.
                <br />
                <span className="text-[#8AA93B]">Your vision.</span>
                <br />
                Your brand.
              </h1>

              <p className="mt-6 max-w-xs text-sm leading-7 text-[#777C73]">
                Create your account and bring your creative ideas
                to life with custom printing.
              </p>
            </div>

            <div className="relative z-10 rounded-2xl border border-[#E6E8E1] bg-white p-6 shadow-sm">
              <Sparkles className="text-[#8AA93B]" size={22} />
              <h3 className="mt-4 text-xl font-semibold">
                Make good things.
              </h3>
              <p className="mt-2 text-xs text-[#777C73]">
                From your imagination to production.
              </p>
            </div>

            <div className="pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full border-[40px] border-[#D8FF67]/30" />
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-12 lg:p-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E6E8E1] bg-[#F7F7F4] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-[#8AA93B]" />
                <span className="eyebrow">Customer registration</span>
              </span>

              <h2 className="mt-7 text-4xl font-semibold tracking-[-0.06em] text-[#171C16]">
                Create account.
              </h2>

              <p className="mt-3 text-sm text-[#777C73]">
                Join Digital Heroes and start creating.
              </p>
            </div>

            <form onSubmit={handleSignup} className="mt-8 space-y-5">

              <div>
                <label className="mb-2 block text-xs font-bold">
                  Full name
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 focus-within:border-[#8AA93B]">
                  <UserRound size={17} className="text-[#777C73]" />
                  <input
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold">
                  Email address
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 focus-within:border-[#8AA93B]">
                  <Mail size={17} className="text-[#777C73]" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold">
                  Password
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 focus-within:border-[#8AA93B]">
                  <LockKeyhole size={17} className="text-[#777C73]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    required
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold">
                  Confirm password
                </label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#E6E8E1] bg-[#F7F7F4] px-4 focus-within:border-[#8AA93B]">
                  <LockKeyhole size={17} className="text-[#777C73]" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    name="confirm_password"
                    value={form.confirm_password}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-3 text-xs leading-5 text-[#777C73]">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-1 accent-[#8AA93B]"
                />
                I agree to the Terms of Service and Privacy Policy.
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-xl border border-[#8AA93B]/30 bg-[#F1F5E9] px-4 py-3 text-sm text-[#526B25]">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !!success}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#171C16] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#343D2E] disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create your account"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#777C73]">
              Already have an account?{" "}
              <Link href="/login" className="font-bold text-[#8AA93B] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
