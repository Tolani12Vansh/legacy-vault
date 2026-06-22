"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });

    if (res.ok) {
      setName("");
      setEmail("");
      // This tells Next.js to refresh the server component and instantly show the new contact!
      router.refresh(); 
    }
    
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-1/3 p-2 rounded bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-1/3 p-2 rounded bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-emerald-500"
        required
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-1/3 p-2 bg-emerald-600 hover:bg-emerald-500 rounded text-sm font-semibold transition disabled:opacity-50"
      >
        {isSubmitting ? "Adding..." : "+ Add"}
      </button>
    </form>
  );
}