// Shows full details for a single expense plus Edit and Delete buttons.

import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useExpensesStore } from '../store/expensesStore';
import { useCategoriesStore } from '../store/categoriesStore';
import LoadingView from '../components/LoadingView';
import ErrorBanner from '../components/ErrorBanner';
import Button from '../components/Button';

export default function ExpenseDetailScreen({ route, navigation }) {
  const { id } = route.params;

  const expense = useExpensesStore((state) => state.selectedExpense);
  const isLoading = useExpensesStore((state) => state.isLoading);
  const isMutating = useExpensesStore((state) => state.isMutating);
  const error = useExpensesStore((state) => state.error);
  const clearError = useExpensesStore((state) => state.clearError);
  const loadExpenseById = useExpensesStore((state) => state.loadExpenseById);
  const removeExpense = useExpensesStore((state) => state.removeExpense);

  const getCategoryById = useCategoriesStore((state) => state.getCategoryById);

  // Fetch full detail on mount. The list response may already have everything
  // we need, but fetching again ensures we have the freshest data.
  useEffect(() => {
    loadExpenseById(id);
  }, [id, loadExpenseById]);

  // Delete handler with confirmation dialog (assignment requires confirmation).
  const handleDelete = () => {
    Alert.alert('Delete expense?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const ok = await removeExpense(id);
          if (ok) navigation.goBack();
          else Alert.alert('Error', 'Could not delete. Please try again.');
        },
      },
    ]);
  };

  if (isLoading || !expense) return <LoadingView message="Loading expense..." />;

  const category = getCategoryById(expense.categoryId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ErrorBanner message={error} onDismiss={clearError} />

      <Text style={styles.title}>{expense.title}</Text>
      <Text style={styles.amount}>Nu. {Number(expense.amount).toFixed(2)}</Text>

      <View style={styles.row}>
        <Text style={styles.fieldLabel}>Category</Text>
        {category ? (
          <View style={[styles.badge, { backgroundColor: category.color }]}>
            <Text style={styles.badgeText}>{category.name}</Text>
          </View>
        ) : (
          <Text style={styles.fieldValue}>—</Text>
        )}
      </View>

      <View style={styles.row}>
        <Text style={styles.fieldLabel}>Date</Text>
        <Text style={styles.fieldValue}>{expense.date}</Text>
      </View>

      <View style={styles.noteBlock}>
        <Text style={styles.fieldLabel}>Note</Text>
        <Text style={styles.note}>{expense.note || 'No note added.'}</Text>
      </View>

      <Button
        title="Edit"
        onPress={() => navigation.navigate('EditExpense', { id: expense.id })}
        style={{ marginTop: 24 }}
      />
      <Button
        title="Delete"
        variant="danger"
        onPress={handleDelete}
        loading={isMutating}
        style={{ marginTop: 12 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  amount: { fontSize: 32, fontWeight: '700', color: '#2563eb', marginTop: 8, marginBottom: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  fieldLabel: { fontSize: 14, color: '#6b7280', fontWeight: '500' },
  fieldValue: { fontSize: 16, color: '#111827', fontWeight: '500' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  noteBlock: { marginTop: 16 },
  note: { fontSize: 15, color: '#374151', marginTop: 6, lineHeight: 22 },
});