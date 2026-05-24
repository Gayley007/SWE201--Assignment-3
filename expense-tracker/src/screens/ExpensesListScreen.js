// Main list screen. Shows all expenses for the signed-in user with filter
// chips, pull-to-refresh, total, and a floating "+" button to add new ones.

import React, { useEffect, useLayoutEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "../hooks/useAuth";
import { useFetchList } from "../hooks/useFetchList";
import { useExpensesStore } from "../store/expensesStore";
import { useCategoriesStore } from "../store/categoriesStore";
import ExpenseListItem from "../components/ExpenseListItem";
import CategoryFilter from "../components/CategoryFilter";
import EmptyState from "../components/EmptyState";
import LoadingView from "../components/LoadingView";
import ErrorBanner from "../components/ErrorBanner";

export default function ExpensesListScreen({ navigation }) {
  const { user, logout } = useAuth();

  // Pull raw state slices (each is a stable reference so no infinite loop).
  // The actual filtering/totaling is done below from these stable inputs.
  const items = useExpensesStore((state) => state.items);
  const filterCategoryId = useExpensesStore((state) => state.filterCategoryId);

  // Derive filtered list + total via useMemo so they're only recomputed
  // when the underlying state actually changes.
  const expenses = React.useMemo(
    () =>
      filterCategoryId
        ? items.filter((e) => e.categoryId === filterCategoryId)
        : items,
    [items, filterCategoryId],
  );
  const total = React.useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses],
  );
  const storeError = useExpensesStore((state) => state.error);
  const clearError = useExpensesStore((state) => state.clearError);
  const loadExpenses = useExpensesStore((state) => state.loadExpenses);

  // Categories are needed for filter chips and item badges; load them once.
  const loadCategories = useCategoriesStore((state) => state.loadCategories);
  const categories = useCategoriesStore((state) => state.items);
  const categoriesLoading = useCategoriesStore((state) => state.isLoading);

  // Bootstrap categories once after login. Expenses still load through the fetch hook.
  useEffect(() => {
    if (categories.length === 0) {
      loadCategories();
    }
  }, [categories.length, loadCategories]);

  // The useFetchList hook drives initial load + pull-to-refresh + retry.
  const {
    isLoading,
    isRefreshing,
    error: fetchError,
    refresh,
  } = useFetchList(async () => {
    await loadExpenses(user.id);
  }, [user?.id]);

  // Put a "Sign Out" link in the header. useLayoutEffect ensures it appears
  // before the screen first paints, avoiding a flicker.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={logout} style={{ marginRight: 12 }}>
          <Text style={{ color: "#dc2626", fontWeight: "600" }}>Sign Out</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, logout]);

  const isBootstrapping = isLoading || categoriesLoading;
  const displayedError = fetchError || storeError;
  const hasNoData = expenses.length === 0;

  if (isBootstrapping) return <LoadingView message="Loading expenses..." />;

  return (
    <View style={styles.container}>
      {/* Header summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Total</Text>
        <Text style={styles.summaryValue}>Nu. {total.toFixed(2)}</Text>
      </View>

      <CategoryFilter />

      <ErrorBanner message={displayedError} onDismiss={clearError} />

      {hasNoData ? (
        displayedError ? (
          // Couldn't load and nothing cached — offer retry.
          <EmptyState
            title="Couldn't load expenses"
            message={displayedError}
            actionLabel="Try Again"
            onAction={refresh}
          />
        ) : (
          <EmptyState
            title="No expenses yet"
            message="Tap the + button to add your first expense."
            actionLabel="Add Expense"
            onAction={() => navigation.navigate("CreateExpense")}
          />
        )
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ExpenseListItem
              expense={item}
              onPress={() =>
                navigation.navigate("ExpenseDetail", { id: item.id })
              }
            />
          )}
          refreshControl={
            // Pull-to-refresh. Hooks into the same loader as initial fetch.
            <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
          }
        />
      )}

      {/* Floating add button. Always visible so user can add from any state. */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateExpense")}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  summary: {
    backgroundColor: "#2563eb",
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  summaryLabel: { color: "#dbeafe", fontSize: 13, fontWeight: "500" },
  summaryValue: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    marginTop: 4,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  fabIcon: { color: "#fff", fontSize: 28, fontWeight: "300", lineHeight: 30 },
});
