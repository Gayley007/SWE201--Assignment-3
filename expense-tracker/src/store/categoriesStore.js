// Categories are loaded once at app start and cached here. They rarely change,
// so we don't need full CRUD — just a loader and a lookup helper.

import { create } from "zustand";
import * as categoriesApi from "../api/categories";

export const useCategoriesStore = create((set, get) => ({
  items: [],
  isLoading: false,
  error: null,

  loadCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const items = await categoriesApi.fetchCategories();
      set({ items, isLoading: false });
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },

  // Lookup helper used throughout the UI to display a category's name/color
  // given just its id (which is what we store on each expense).
  getCategoryById: (id) => {
    return get().items.find((c) => c.id === id) || null;
  },
}));
