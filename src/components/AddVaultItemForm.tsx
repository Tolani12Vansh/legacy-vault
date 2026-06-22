"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddVaultItemForm() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const res = await fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });

    if (res.ok) {
      setTitle("");
      setContent("");
      router.refresh(); // Instantly update the dashboard
    }
    
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 mt-4 border-t border-slate-800 pt-4">
      <h4 className="text-sm font-semibold text-slate-300">Add New Secret Note</h4>
      <input
        type="text"
        placeholder="Document Title (e.g., Bank Passwords)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full p-2 rounded bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
        required
      />
      <textarea
        placeholder="Enter your sensitive data here... (It will be encrypted in the database)"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full p-2 rounded bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500 h-24 resize-none"
        required
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full p-2 bg-emerald-600 hover:bg-emerald-500 rounded text-sm font-semibold transition disabled:opacity-50"
      >
        {isSubmitting ? "Encrypting & Saving..." : "🔒 Encrypt & Save to Vault"}
      </button>
    </form>
  );
}