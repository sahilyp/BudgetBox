"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import localforage from "localforage";

export type SyncStatus = "local-only" | "sync-pending" | "synced";

export interface Budget {
  month: string;
  income: number;
  monthlyBills: number;
  food: number;
  transport: number;
  subscriptions: number;
  miscellaneous: number;
  updatedAt: string;
  serverUpdatedAt?: string;
  syncStatus: SyncStatus;
}

export interface MonthlySnapshot {
  month: string;
  income: number;
  totalSpend: number;
  savings: number;
  createdAt: string;
}

interface BudgetState {
  budget: Budget;
  history: MonthlySnapshot[];
  setField: (
    field: keyof Omit<Budget, "updatedAt" | "serverUpdatedAt" | "syncStatus">,
    value: number | string
  ) => void;
  markSynced: (serverTimestamp: string) => void;
  setFromServer: (serverBudget: Partial<Budget> & { updatedAt: string }) => void;
  saveSnapshot: () => void;
}

const defaultBudget: Budget = {
  month: new Date().toISOString().slice(0, 7),
  income: 0,
  monthlyBills: 0,
  food: 0,
  transport: 0,
  subscriptions: 0,
  miscellaneous: 0,
  updatedAt: new Date().toISOString(),
  syncStatus: "local-only",
};

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set, get) => ({
      budget: defaultBudget,
      history: [],

      setField: (field, value) => {
        const budget = get().budget;
        set({
          budget: {
            ...budget,
            [field]: typeof value === "string" ? value : Number(value),
            updatedAt: new Date().toISOString(),
            syncStatus:
              budget.syncStatus === "synced"
                ? "sync-pending"
                : budget.syncStatus,
          },
        });
      },

      markSynced: (serverTimestamp) => {
        const budget = get().budget;
        set({
          budget: {
            ...budget,
            serverUpdatedAt: serverTimestamp,
            syncStatus: "synced",
          },
        });
      },

      setFromServer: (serverBudget) => {
        const b = get().budget;
        set({
          budget: {
            ...b,
            ...serverBudget,
            serverUpdatedAt: serverBudget.updatedAt,
            syncStatus: "synced",
          },
        });
      },

      // Save current month as a snapshot in local history
      saveSnapshot: () => {
        const { budget, history } = get();

        const totalSpend =
          budget.monthlyBills +
          budget.food +
          budget.transport +
          budget.subscriptions +
          budget.miscellaneous;

        const savings = budget.income - totalSpend;

        const snapshot: MonthlySnapshot = {
          month: budget.month,
          income: budget.income,
          totalSpend,
          savings,
          createdAt: new Date().toISOString(),
        };

        // If same month exists, replace it; else push
        const existingIndex = history.findIndex(
          (h) => h.month === snapshot.month
        );

        let nextHistory: MonthlySnapshot[];
        if (existingIndex >= 0) {
          nextHistory = [...history];
          nextHistory[existingIndex] = snapshot;
        } else {
          nextHistory = [...history, snapshot];
        }

        // sort by month (ascending)
        nextHistory.sort((a, b) => a.month.localeCompare(b.month));

        set({ history: nextHistory });
      },
    }),
    {
      name: "budgetbox-store",
      storage: createJSONStorage(() => localforage),
    }
  )
);
