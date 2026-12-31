"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeProvider";

interface AdminLoginFormProps {
  passwordConfigured: boolean;
}

export function AdminLoginForm({ passwordConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim()) {
      setErrorMessage("Enter your admin passcode to continue.");
      passwordInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setErrorMessage(payload.error ?? "Authentication failed.");
        setSubmitting(false);
        passwordInputRef.current?.focus();
        return;
      }

      router.refresh();
    } catch {
      setErrorMessage("Network error while signing in. Please try again.");
      setSubmitting(false);
      passwordInputRef.current?.focus();
    }
  };

  return (
    <div className="min-h-dvh bg-[#080808] text-[#faf9f6]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-6">
          <Link href="/us" className="inline-flex items-center gap-2.5 transition hover:opacity-90">
            <BrandLogo className="h-[24px] w-auto" />
            <span className="rounded border border-white/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f3d587]">
              Admin
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/docs"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/12 px-3 py-1.5 text-xs font-medium text-[#dcdad2] transition hover:border-white/25 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Docs</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-md flex-col justify-center px-5 py-20 sm:py-28">
        <div className="rounded-2xl border border-white/12 bg-[#111216] p-7 shadow-2xl sm:p-9">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f3d587]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sidq Control Center</span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl">
            Sign in to Admin Panel
          </h1>
          <p className="mt-2 text-sm leading-[1.65] text-[#c8c5bc]">
            Manage published Docs posts, drafts, SEO overrides, and Cloudflare D1 data.
          </p>

          {!passwordConfigured && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-amber-300/35 bg-amber-300/10 p-4 text-xs leading-relaxed text-[#f3d587]"
            >
              <p className="font-semibold">Admin passcode not set yet</p>
              <p className="mt-1 text-[#dcdad2]">
                Add <code className="font-mono text-[#f3d587]">ADMIN_PASSWORD=your-secret</code> to{" "}
                <code className="font-mono text-white">.env.local</code> (and Vercel Environment
                Variables) then reload this page.
              </p>
            </div>
          )}

          <form
            method="POST"
            onSubmit={handleSubmit}
            aria-labelledby="admin-login-heading"
            className="mt-6 space-y-5"
          >
            <div>
              <label
                id="admin-login-heading"
                htmlFor="admin-password"
                className="block text-xs font-medium text-[#dcdad2]"
              >
                Admin Passcode <span aria-hidden="true">*</span>
              </label>
              <p id="admin-password-hint" className="mt-1 text-[11px] text-[#a8a69e]">
                Matches <code className="font-mono">ADMIN_PASSWORD</code> in your server environment.
              </p>

              <div className="relative mt-2">
                <input
                  ref={passwordInputRef}
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  aria-invalid={errorMessage ? "true" : "false"}
                  aria-describedby={
                    errorMessage ? "admin-password-hint admin-login-error" : "admin-password-hint"
                  }
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Enter admin passcode..."
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] py-3 pr-11 pl-3.5 text-base text-white placeholder:text-[#7c7a72] focus:border-[#f3d587]/60 focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#a8a69e] transition hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div aria-live="polite" className="min-h-[1.25rem]">
              {errorMessage && (
                <p
                  id="admin-login-error"
                  className="rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                >
                  {errorMessage}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !passwordConfigured}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              <span>{submitting ? "Signing in..." : "Unlock Control Center"}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
