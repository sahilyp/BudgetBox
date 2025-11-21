// backend/server.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

const app = express();
app.use(cors());
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const PORT = process.env.PORT || 4000;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function getUserIdFromToken(authHeader) {
  if (!authHeader) return null;
  const token = authHeader.replace("Bearer ", "");

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user.id;
}

// Health check
app.get("/", (req, res) => {
  res.send("BudgetBox backend running");
});

// POST /budget/sync
app.post("/budget/sync", async (req, res) => {
  try {
    const userId = await getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { budget } = req.body;
    if (!budget) {
      return res.status(400).json({ message: "Missing budget object" });
    }

    const now = new Date().toISOString();

    const { error } = await supabase.from("budgets").upsert(
      {
        user_id: userId,
        month: budget.month,
        income: budget.income,
        monthly_bills: budget.monthlyBills,
        food: budget.food,
        transport: budget.transport,
        subscriptions: budget.subscriptions,
        miscellaneous: budget.miscellaneous,
        updated_at: now,
      },
      {
        onConflict: "user_id,month",
      }
    );

    if (error) {
      console.error(error);
      return res.status(500).json({ message: "Database error" });
    }

    res.json({ success: true, serverTimestamp: now });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /budget/latest
app.get("/budget/latest", async (req, res) => {
  try {
    const userId = await getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { data, error } = await supabase
      .from("budgets")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(error);
      return res.status(500).json({ message: "Database error" });
    }

    if (!data) {
      return res.json({ budget: null });
    }

    const mapped = {
      month: data.month,
      income: data.income,
      monthlyBills: data.monthly_bills,
      food: data.food,
      transport: data.transport,
      subscriptions: data.subscriptions,
      miscellaneous: data.miscellaneous,
      updatedAt: data.updated_at,
    };

    res.json({ budget: mapped });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`BudgetBox API listening on port ${PORT}`);
});
