"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isLogin) {
      // Handle Sign In using NextAuth
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result?.error) {
        setError("Invalid credentials. Try again.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } else {
      // Handle Registration
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        // Automatically sign in after registering
        await signIn("credentials", {
          redirect: false,
          email,
          password,
        });
        router.push("/dashboard");
        router.refresh();
      }
    }
  };

  return (
    <div className="max-w-md w-full mx-auto p-6 bg-slate-900 border border-slate-800 rounded-xl text-white shadow-xl">
      <h2 className="text-2xl font-bold text-center mb-6">
        {isLogin ? "Access Your Vault" : "Create Legacy Vault"}
      </h2>
      
      {error && <p className="text-red-400 text-sm mb-4 text-center bg-red-900/20 p-2 rounded">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 rounded bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              required
            />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-300">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 rounded bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-300">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 rounded bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 px-4 rounded bg-emerald-600 hover:bg-emerald-500 font-semibold transition-colors mt-2"
        >
          {isLogin ? "Sign In" : "Register"}
        </button>
      </form>

      <button
        onClick={() => {
          setIsLogin(!isLogin);
          setError(""); // clear errors when toggling
        }}
        className="w-full text-center text-sm text-slate-400 mt-6 hover:text-white transition-colors"
      >
        {isLogin ? "Need an account? Register here" : "Already have an account? Sign In"}
      </button>
    </div>
  );
}