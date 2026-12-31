"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // In a real implementation, this would use NextAuth or a custom auth solution
      // For now, we'll simulate a successful login
      if (email === "admin@foxlune.example" && password === "admin123") {
        // Set session - in production, this would use proper auth
        window.location.href = "/dashboard";
      } else {
        setError("Invalid email or password");
        setIsLoading(false);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-midnightNavy flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full border border-slateGrey/20">
        <div className="text-center mb-8">
          <h2 className="font-manrope font-bold text-3xl text-midnightNavy">Foxlune Admin</h2>
          <p className="text-slateGrey text-sm">Sign in to access the admin dashboard</p>
        </div>

        {error && (
          <div className="bg-error/10 border border-error/20 rounded-md p-4 mb-6 text-error text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="font-manrope font-medium text-sm text-slateGrey mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
              placeholder="admin@foxlune.example"
            />
          </div>
          <div>
            <label className="font-manrope font-medium text-sm text-slateGrey mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
              placeholder="•••••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full font-manrope font-medium text-warmWhite bg-foxOrange py-3 rounded-full hover:bg-orange-600 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slateGrey">
          Don't have an account? <Link href="/contact" className="text-foxOrange hover:text-orange-600 transition-colors">Contact us</Link>
        </p>
      </div>
    </div>
  );
}