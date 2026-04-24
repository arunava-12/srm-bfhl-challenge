"use client";

import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState(`A->B
A->C
B->D
C->E
E->F`);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submitData = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = input
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);

      const res = await fetch("/api/bfhl", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data }),
      });

      const json = await res.json();

      if (!res.ok) throw new Error(json.error || "Request failed");

      setResult(json);
    } catch (err: any) {
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white px-6 py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-4xl font-bold">BFHL Hierarchy Analyzer</h1>
        <p className="text-zinc-400">
          Enter one edge per line (example: A-&gt;B)
        </p>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={10}
          className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-4 outline-none"
        />

        <button
          onClick={submitData}
          disabled={loading}
          className="px-5 py-3 rounded-xl bg-white text-black font-medium hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Analyze"}
        </button>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/20 border border-red-500">
            {error}
          </div>
        )}

        {result && (
          <pre className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 overflow-auto text-sm">
{JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </main>
  );
}