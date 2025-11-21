"use client";

import { useState } from "react";
import { useBudgetStore } from "@/store/budgetStore";

export function SyncBar() {
  const { budget, markSynced, setFromServer } = useBudgetStore();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const statusLabel =
    budget.syncStatus === "local-only"
      ? "Local Only"
      : budget.syncStatus === "sync-pending"
      ? "Sync Pending"
      : "Synced";

  async function syncNow() {
    try {
      setLoading(true);
      setSyncMessage(null);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/budget/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // include JWT if you are logged in via Supabase
          // Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({ budget }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Sync failed");

      markSynced(data.serverTimestamp);
      setSyncMessage("Synced with server ✅");
    } catch (err: any) {
      setSyncMessage(err.message || "Sync failed");
    } finally {
      setLoading(false);
    }
  }

  async function pullLatest() {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/budget/latest`, {
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (res.ok && data.budget) {
        setFromServer(data.budget);
        setSyncMessage("Pulled latest from server.");
      }
    } catch (err) {
      setSyncMessage("Could not fetch latest from server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full border-b bg-white/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-4xl mx-auto flex items-center justify-between p-3 gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-1 rounded-full border text-gray-700 bg-gray-100">
            Status: {statusLabel}
          </span>
          {syncMessage && <span className="text-gray-500">{syncMessage}</span>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={pullLatest}
            className="text-xs border rounded px-3 py-1 hover:bg-gray-100"
          >
            Fetch Latest
          </button>
          <button
            onClick={syncNow}
            disabled={loading}
            className="text-xs bg-indigo-600 text-white rounded px-3 py-1 disabled:opacity-60"
          >
            {loading ? "Syncing..." : "Sync Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
