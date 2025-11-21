"use client";

import { useMemo, useEffect, useState } from "react";
import { useBudgetStore } from "@/store/budgetStore";
import { formatIndianNumber } from "@/lib/formatIndianNumber";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = ["#2563eb", "#16a34a", "#f97316", "#8b5cf6", "#ef4444"];

// Simple animated number hook
function useAnimatedNumber(value: number, duration = 400) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const start = display;
    const end = value;
    const diff = end - start;
    if (diff === 0) return;

    const startTime = performance.now();
    let frameId: number;

    const animate = (time: number) => {
      const progress = Math.min((time - startTime) / duration, 1);
      const current = start + diff * progress;
      setDisplay(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return display;
}

export function BudgetDashboard() {
  const { budget, history, saveSnapshot } = useBudgetStore();

  const {
    totalSpend,
    burnRate,
    savings,
    categoryData,
    warnings,
    monthEndPrediction,
  } = useMemo(() => {
    const totalSpend =
      budget.monthlyBills +
      budget.food +
      budget.transport +
      budget.subscriptions +
      budget.miscellaneous;

    const burnRate = budget.income ? totalSpend / budget.income : 0;
    const savings = budget.income - totalSpend;

    const categoryData = [
      { name: "Bills", value: budget.monthlyBills },
      { name: "Food", value: budget.food },
      { name: "Transport", value: budget.transport },
      { name: "Subscriptions", value: budget.subscriptions },
      { name: "Misc", value: budget.miscellaneous },
    ];

    const monthEndPrediction = {
      expectedSpend: totalSpend,
      expectedSavings: savings,
    };

    const warnings: string[] = [];
    if (budget.income > 0) {
      if (budget.food > 0.4 * budget.income) {
        warnings.push(
          "Food is above 40% of your income – reduce food spend next month."
        );
      }
      if (budget.subscriptions > 0.3 * budget.income) {
        warnings.push(
          "Subscriptions are 30%+ of your income — consider cancelling unused apps."
        );
      }
    }
    if (savings < 0) {
      warnings.push("Your expenses exceed your income – savings are negative.");
    }

    return {
      totalSpend,
      burnRate,
      savings,
      categoryData,
      warnings,
      monthEndPrediction,
    };
  }, [budget]);

  // Animated values
  const animatedSavings = useAnimatedNumber(savings);
  const animatedSpend = useAnimatedNumber(totalSpend);
  const animatedBurnRate = useAnimatedNumber(
    isFinite(burnRate) ? burnRate * 100 : 0
  );

  // Compact mode state
  const [compact, setCompact] = useState(false);

  // Prepare history for line chart
  const trendData = useMemo(
    () =>
      history.map((h) => ({
        month: h.month,
        savings: h.savings,
        totalSpend: h.totalSpend,
      })),
    [history]
  );

  // Dynamic classes for burn rate + savings
  const burnRateColor =
    !isFinite(burnRate) || budget.income === 0
      ? "text-gray-700"
      : burnRate < 0.6
      ? "text-emerald-600"
      : burnRate < 1
      ? "text-amber-600"
      : "text-rose-600";

  const savingsColor =
    savings > 0 ? "text-emerald-600" : savings < 0 ? "text-rose-600" : "text-gray-800";

  return (
    <div className="space-y-4">
      {/* Toolbar: compact toggle + save to history */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCompact((prev) => !prev)}
            className="text-[11px] rounded-full border border-slate-300 bg-slate-50 px-3 py-1 hover:bg-slate-100 transition"
          >
            {compact ? "Expand Dashboard" : "Compact Widget Mode"}
          </button>
          <span className="text-[11px] text-gray-500">
            Month: <span className="font-medium">{budget.month}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={saveSnapshot}
          className="text-[11px] rounded-full bg-indigo-600 text-white px-3 py-1 hover:bg-indigo-500 transition shadow-sm"
        >
          Save Month to History
        </button>
      </div>

      {/* Top cards – always visible */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Burn Rate */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-gray-500">🔥 Burn Rate</p>
          <p
            className={`mt-1 text-2xl font-bold break-words max-w-full overflow-hidden ${burnRateColor}`}
          >
            {isFinite(burnRate) && budget.income > 0
              ? `${animatedBurnRate.toFixed(1)}%`
              : "--"}
          </p>
          <p className="mt-1 text-[11px] text-gray-500">
            Total expenses divided by income.
          </p>
        </div>

        {/* Savings Potential */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-gray-500">💸 Savings Potential</p>
          <p
            className={`mt-1 text-xl md:text-2xl font-bold break-words max-w-full overflow-hidden leading-tight ${savingsColor}`}
          >
            ₹ {formatIndianNumber(animatedSavings)}
          </p>
          <p className="mt-1 text-[11px] text-gray-500">
            Income minus total spend.
          </p>
        </div>

        {/* Total Spend */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <p className="text-xs text-gray-500">📦 Total Spend</p>
          <p className="mt-1 text-xl font-bold text-gray-900 break-words max-w-full overflow-hidden">
            ₹ {formatIndianNumber(animatedSpend)}
          </p>
          <p className="mt-1 text-[11px] text-gray-500">
            Bills, food, transport, subscriptions & misc.
          </p>
        </div>
      </div>

      {/* Compact mode: only show cards + small trend */}
      {compact ? (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-800">
              📈 Savings Trend (Compact)
            </h3>
            <span className="text-[11px] text-gray-500">
              Local history only (offline).
            </span>
          </div>
          <div className="h-36">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={10} />
                  <YAxis fontSize={10} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="savings"
                    stroke="#16a34a"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-gray-500">
                Save a few months to history to see the trend.
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
  <h3 className="text-sm font-medium mb-2 text-gray-800">
    🍰 Category Split
  </h3>

  {totalSpend <= 0 ? (
    <p className="text-xs text-gray-500">
      Add some values in your monthly budget to see category breakdown.
    </p>
  ) : (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={categoryData}
            dataKey="value"
            nameKey="name"
            outerRadius={95}
            label
          >
            {categoryData.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )}
</div>

          {/* Full mode: Monthly history line graph */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-800">
                📈 Monthly Savings & Spend (History)
              </h3>
              <span className="text-[11px] text-gray-500">
                Stored locally in your browser.
              </span>
            </div>
            <div className="h-64">
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={10} />
                    <YAxis fontSize={10} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="savings"
                      name="Savings"
                      stroke="#16a34a"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="totalSpend"
                      name="Total Spend"
                      stroke="#2563eb"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-gray-500">
                  Click “Save Month to History” to build your monthly trend.
                </p>
              )}
            </div>
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <h3 className="font-semibold mb-2 text-gray-900">
                ⚠️ Anomaly Warnings
              </h3>
              <ul className="list-disc pl-5 text-sm space-y-1 text-gray-800">
                {warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
