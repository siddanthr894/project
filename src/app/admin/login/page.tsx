"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock, ShoppingBag } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      showToast({
        type: "success",
        title: "Signed in",
        description: "Welcome to Saheli Memsaab Fashion Admin.",
      });
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-ebony-charcoal hover:text-ebony"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </Link>

          <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-full border-2 border-ebony bg-mustard text-ebony">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="mt-4 font-script text-3xl font-bold text-ebony">
            Saheli Memsaab
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-ebony">
            Store Admin Sign In
          </h1>
          <p className="mt-1 text-sm text-ebony-charcoal">
            Authorized personnel only &middot; SAHELI MEMSAAB FASHION
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border-2 border-ebony bg-white p-6 shadow-boutique sm:p-8"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@sahelifashion.local"
              className="input-field"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ebony-charcoal"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="input-field"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>Sign In to Dashboard</span>
              </>
            )}
          </button>

          <p className="pt-2 text-center text-xs leading-relaxed text-ebony-muted">
            Protected by server-side session verification. See{" "}
            <code className="rounded bg-cream-warm px-1 py-0.5 text-[11px]">
              README.md
            </code>{" "}
            for Supabase admin setup and local development configuration.
          </p>
        </form>
      </div>
    </div>
  );
}
