// Global state for the primary entity: expenses. Holds the list, the currently
// viewed expense, and exposes CRUD actions that call the API and update state.
// Not persisted — expenses always come fresh from the backend on app start.

import { create } from "zustand";
import * as expensesApi from "../api/expenses";

export const useExpensesStore = create((set, get) => ({
  // --- State ---
  items: [], // All expenses for the current user
  selectedExpense: null, // Full detail of the expense currently being viewed/edited
  isLoading: false, // True while the list is being fetched
  isMutating: false, // True during create / update / delete
  error: null, // Error message string, or null
  filterCategoryId: null, // null = show all categories; otherwise filter by id

  // --- Actions ---

  // Load the full list from the backend. Called on app start and after
  // pull-to-refresh. The `userId` arg scopes the list to the signed-in user.
  loadExpenses: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const items = await expensesApi.fetchExpenses({ userId });
      set({ items, isLoading: false });
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },

  // Load a single expense's full detail. Used by the detail/edit screen.
  loadExpenseById: async (id) => {
    set({ isLoading: true, error: null, selectedExpense: null });
    try {
      const expense = await expensesApi.fetchExpenseById(id);
      set({ selectedExpense: expense, isLoading: false });
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },

  // Create a new expense. Optimistically adds the returned record to the list
  // so the UI updates immediately without re-fetching the whole list.
  addExpense: async (expense) => {
    set({ isMutating: true, error: null });
    try {
      const created = await expensesApi.createExpense(expense);
      set((state) => ({
        items: [created, ...state.items],
        isMutating: false,
      }));
      return created;
    } catch (err) {
      set({ error: err.message, isMutating: false });
      return null;
    }
  },

  // Update an existing expense. Replaces the matching item in the list.
  editExpense: async (id, expense) => {
    set({ isMutating: true, error: null });
    try {
      const updated = await expensesApi.updateExpense(id, expense);
      set((state) => ({
        items: state.items.map((e) => (e.id === id ? updated : e)),
        selectedExpense: updated,
        isMutating: false,
      }));
      return updated;
    } catch (err) {
      set({ error: err.message, isMutating: false });
      return null;
    }
  },

  // Delete an expense. Removes it from the list on success.
  removeExpense: async (id) => {
    set({ isMutating: true, error: null });
    try {
      await expensesApi.deleteExpense(id);
      set((state) => ({
        items: state.items.filter((e) => e.id !== id),
        selectedExpense: null,
        isMutating: false,
      }));
      return true;
    } catch (err) {
      set({ error: err.message, isMutating: false });
      return false;
    }
  },

  // Filter actions. The filter is applied via the selector below, not by
  // re-fetching, so changing it is instant.
  setFilterCategoryId: (categoryId) => set({ filterCategoryId: categoryId }),
  clearFilter: () => set({ filterCategoryId: null }),

  // Clear error (for dismissing error banners in the UI).
  clearError: () => set({ error: null }),

  // Clear all expense-related UI state. Used on logout so the next login
  // starts from a clean slate and retry/empty states behave correctly.
  clearStore: () =>
    set({
      items: [],
      selectedExpense: null,
      isLoading: false,
      isMutating: false,
      error: null,
      filterCategoryId: null,
    }),
}));

// --- Selectors ---
// Selectors derive computed values from state. Components use them to avoid
// re-running filtering logic on every render and to keep render-relevant
// subscriptions minimal.

export const selectFilteredExpenses = (state) => {
  if (!state.filterCategoryId) return state.items;
  return state.items.filter((e) => e.categoryId === state.filterCategoryId);
};

export const selectTotalAmount = (state) => {
  const list = selectFilteredExpenses(state);
  return list.reduce((sum, e) => sum + Number(e.amount || 0), 0);
};
