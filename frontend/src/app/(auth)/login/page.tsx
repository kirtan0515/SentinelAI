"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.detail || "Invalid credentials");
      }

      const data = await response.json();
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      router.push("/dashboard");
    } catch (err: any) {
      // If backend is not running, allow demo mode
      if (!demoMode && (err.message === "Failed to fetch" || err.message.includes("NetworkError"))) {
        // Demo mode — simulate login
        localStorage.setItem("access_token", "demo-token");
        localStorage.setItem("refresh_token", "demo-refresh");
        localStorage.setItem("demo_user", JSON.stringify({
          id: "demo-user-id",
          email: email || "admin@sentinelai.io",
          username: "admin",
          full_name: "Demo Admin",
          role: "admin",
          is_active: true,
          is_verified: true,
          mfa_enabled: false,
        }));
        router.push("/dashboard");
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Hosted demo: create a throwaway account so every visitor starts with
  // empty chat history and nobody shares credentials.
  const handleLiveDemo = async () => {
    setLoading(true);
    setError("");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    const id = crypto.randomUUID().replace(/-/g, "");
    const creds = {
      email: `demo-${id.slice(0, 10)}@example.com`,
      username: `demo-${id.slice(0, 10)}`,
      password: id.slice(10, 30) + "Aa1!",
      full_name: "Demo visitor",
    };
    try {
      const reg = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(creds),
      });
      if (!reg.ok) throw new Error("Could not create a demo account. Try again.");
      const login = await fetch(`${apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: creds.email, password: creds.password }),
      });
      if (!login.ok) throw new Error("Could not sign in to the demo account. Try again.");
      const data = await login.json();
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      router.push("/chat");
    } catch (err: any) {
      setError(
        err.message === "Failed to fetch"
          ? "The server is waking up. Wait a few seconds and try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    localStorage.setItem("access_token", "demo-token");
    localStorage.setItem("refresh_token", "demo-refresh");
    localStorage.setItem("demo_user", JSON.stringify({
      id: "demo-user-id",
      email: "admin@sentinelai.io",
      username: "admin",
      full_name: "Demo Admin",
      role: "admin",
      is_active: true,
      is_verified: true,
      mfa_enabled: false,
    }));
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8">
          <Link href="/" className="text-xl font-semibold tracking-tight">SentinelAI</Link>
          <p className="mt-3 text-sm text-muted-foreground">Sign in to continue</p>
        </div>

        {/* Form */}
        <div className="rounded border border-input bg-card p-6">
          {error && (
            <div className="mb-4 rounded bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sentinelai.io"
                className="w-full rounded border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring transition"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 transition"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {(
          <>
          <div className="mt-4 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-3 text-muted-foreground">or</span>
            </div>
          </div>

          <button
            onClick={demoMode ? handleLiveDemo : handleDemoLogin}
            disabled={loading}
            className="mt-4 w-full rounded border border-input py-2.5 text-sm font-medium text-foreground hover:bg-background transition"
          >
            {demoMode ? (loading ? "Creating demo account..." : "Try the demo (no sign-up)") : "Continue with Demo Account"}
          </button>
          </>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="underline underline-offset-4 hover:no-underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
