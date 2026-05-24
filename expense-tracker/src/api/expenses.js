// CRUD functions for the Expense entity. These are the only place that knows
// the exact endpoint URLs — screens and hooks just call these by name.

import { apiClient } from "./client";

// GET /expenses — fetch all expenses, optionally filtered by category or user.
// JSON Server supports query string filtering: /expenses?categoryId=1
export function fetchExpenses({ categoryId, userId } = {}) {
  const params = new URLSearchParams();
  if (categoryId) params.append("categoryId", categoryId);
  if (userId) params.append("userId", userId);
  const qs = params.toString();
  return apiClient.get(`/expenses${qs ? "?" + qs : ""}`);
}

// GET /expenses/:id — fetch a single expense's full details.
export function fetchExpenseById(id) {
  return apiClient.get(`/expenses/${id}`);
}

// POST /expenses — create a new expense. The backend assigns the id.
export function createExpense(expense) {
  return apiClient.post("/expenses", expense);
}

// PUT /expenses/:id — replace an existing expense. We use PUT (not PATCH) so
// the request fully specifies the new state of the record.
export function updateExpense(id, expense) {
  return apiClient.put(`/expenses/${id}`, expense);
}

// DELETE /expenses/:id — remove an expense permanently.
export function deleteExpense(id) {
  return apiClient.delete(`/expenses/${id}`);
}
