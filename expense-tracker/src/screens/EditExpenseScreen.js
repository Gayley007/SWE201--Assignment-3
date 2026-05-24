// Wraps ExpenseForm pre-filled with the selected expense's data. Calls the
// edit action on save instead of the create action.

import React from 'react';
import { Alert } from 'react-native';
import ExpenseForm from '../components/ExpenseForm';
import { useExpensesStore } from '../store/expensesStore';
import LoadingView from '../components/LoadingView';

export default function EditExpenseScreen({ route, navigation }) {
  const { id } = route.params;

  // We rely on the detail screen already having loaded selectedExpense.
  // If the user navigated here directly (unlikely with our flow), we'd need
  // to load it; for now we just show a loader.
  const expense = useExpensesStore((state) => state.selectedExpense);
  const editExpense = useExpensesStore((state) => state.editExpense);

  if (!expense || expense.id !== id) return <LoadingView message="Loading expense..." />;

  // Prefill the form with the existing expense's values.
  const initialValues = {
    title: expense.title,
    amount: String(expense.amount),
    date: expense.date,
    categoryId: expense.categoryId,
    note: expense.note || '',
  };

  const handleSubmit = async (values) => {
    // Preserve the original userId — only the editable fields change.
    const result = await editExpense(id, { ...values, userId: expense.userId });
    if (result) {
      Alert.alert('Success', 'Expense updated.');
      navigation.goBack();
    } else {
      Alert.alert('Error', 'Could not update. Please try again.');
    }
  };

  return (
    <ExpenseForm
      initialValues={initialValues}
      onSubmit={handleSubmit}
      submitLabel="Save Changes"
    />
  );
}