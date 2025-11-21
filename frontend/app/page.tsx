// src/app/page.tsx
"use client";

import { SyncBar } from "@/components/SyncBar";
import { useBudgetStore } from "@/store/budgetStore";
import { BudgetDashboard } from "@/components/BudgetDashboard";

const fields = [
  { key: "income", label: "Income" },
  { key: "monthlyBills", label: "Monthly Bills" },
  { key: "food", label: "Food" },
  { key: "transport", label: "Transport" },
  { key: "subscriptions", label: "Subscriptions" },
  { key: "miscellaneous", label: "Miscellaneous" },
] as const;

export default function HomePage() {
  const { budget, setField } = useBudgetStore();

  const totalSpend =
    budget.monthlyBills +
    budget.food +
    budget.transport +
    budget.subscriptions +
    budget.miscellaneous;

  const savings = budget.income - totalSpend;
  const burnRate = budget.income ? totalSpend / budget.income : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      {/* Top sync bar */}
      <SyncBar />

      {/* Decorative background circles */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-32 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
        <div className="absolute top-40 -right-32 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
      </div>

      <main className="max-w-6xl mx-auto px-4 pb-10 pt-8 space-y-8">
        {/* Header / Hero */}
        <section className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/60 border border-slate-700/60 px-3 py-1 text-xs text-slate-300 mb-3">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Offline-first • Auto-save • Sync safe
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
              BudgetBox
              <span className="block text-lg md:text-xl text-slate-300 mt-1">
                Your offline-first personal budgeting dashboard.
              </span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-slate-300 max-w-xl">
              Track your monthly income and expenses, even with zero internet. Every change
              auto-saves locally and syncs to the cloud when you’re back online.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/70 border border-slate-700/70 px-4 py-3 shadow-lg shadow-slate-950/50 min-w-[230px]">
            <p className="text-xs text-slate-400 mb-1">Active month</p>
            <div className="flex items-center gap-2">
              <input
                type="month"
                className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-50 shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                value={budget.month}
                onChange={(e) => setField("month", e.target.value)}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              Changes are stored in your browser (IndexedDB) instantly.
            </p>
          </div>
        </section>

        {/* Main content: form + dashboard */}
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          {/* Left: Budget form + quick stats */}
          <div className="space-y-5">
            {/* Quick stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-slate-900/70 border border-slate-800/80 px-4 py-3 shadow">
                <p className="text-[11px] text-slate-400">🔥 Burn Rate</p>
                <p className="mt-1 text-xl font-semibold">
                  {isFinite(burnRate) && budget.income > 0
                    ? `${(burnRate * 100).toFixed(1)}%`
                    : "--"}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Total spend vs. income this month.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/70 border border-slate-800/80 px-4 py-3 shadow">
                <p className="text-[11px] text-slate-400">💸 Savings Potential</p>
                <p
                  className={`mt-1 text-xl font-semibold ${
                    savings < 0 ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  ₹ {savings.toFixed(0)}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Income minus total planned expenses.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/70 border border-slate-800/80 px-4 py-3 shadow">
                <p className="text-[11px] text-slate-400">📦 Total Spend</p>
                <p className="mt-1 text-xl font-semibold">₹ {totalSpend.toFixed(0)}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Bills, food, transport, subscriptions & misc.
                </p>
              </div>
            </div>

            {/* Budget form card */}
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-xl shadow-black/50 p-5 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-medium">Monthly Budget</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Adjust your spending plan. Each value auto-saves as soon as you type.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center rounded-full bg-slate-800/80 border border-slate-700 px-3 py-1 text-[11px] text-slate-300">
                  ⌨️ Auto-save on every keystroke
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {fields.map((f) => (
                  <div
                    key={f.key}
                    className="group flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 px-3 py-3 hover:border-indigo-500/70 hover:bg-slate-900 transition-colors"
                  >
                    <label className="text-xs font-medium text-slate-300 mb-1 flex items-center justify-between">
                      <span>{f.label}</span>
                      <span className="text-[10px] text-slate-500 group-hover:text-indigo-300">
                        ₹ per month
                      </span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-50 shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-transparent"
                      value={(budget as any)[f.key] ?? 0}
                      onChange={(e) =>
                        setField(f.key as any, Number(e.target.value) || 0)
                      }
                    />
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-500 mt-1">
                Your data never leaves this device until you press{" "}
                <span className="font-semibold">Sync</span>.
              </p>
            </div>
          </div>

          {/* Right: Dashboard (charts + warnings) */}
          <div className="rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-xl shadow-black/50 p-5 md:p-6">
            <BudgetDashboard />
          </div>
        </section>
      </main>
    </div>
  );
}
