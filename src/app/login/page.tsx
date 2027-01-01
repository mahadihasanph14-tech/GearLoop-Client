"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const router = useRouter();
  const params = useSearchParams();

  const callback = params.get("callbackUrl");
  const redirectPath =
    callback?.startsWith("/") && !callback.startsWith("//")
      ? callback
      : "/dashboard";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        toast.error(result.error.message || "Login failed.");
        return;
      }

      toast.success("Welcome back!");
      router.push(redirectPath);
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to login. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin() {
    if (busy) return;

    setBusy(true);

    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectPath,
      });
    } catch (error) {
      console.error("Google login error:", error);

      toast.error("Google login failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <form className="form-card" onSubmit={submit}>
        <span className="eyebrow">WELCOME BACK</span>

        <h1>Login to GearLoop</h1>

        <div className="form-row">
          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
          />
        </div>

        <div className="form-row">
          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
          />
        </div>

        <button
          className="button"
          type="submit"
          disabled={busy}
        >
          {busy ? "Signing in..." : "Login"}
        </button>

        <button
          type="button"
          className="button button-outline"
          style={{ width: "100%", marginTop: 12 }}
          onClick={googleLogin}
          disabled={busy}
        >
          Continue with Google
        </button>

        <p className="muted">
          New here? <Link href="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}