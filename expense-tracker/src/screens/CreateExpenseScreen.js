// Wraps ExpenseForm with empty initial values and the "create" action.

import React from 'react';
import { Alert } from 'react-native';
import ExpenseForm from '../components/ExpenseForm';
import { useExpensesStore } from '../store/expensesStore';
import { useAuth } from '../hooks/useAuth';

export default function CreateExpenseScreen({ navigation }) {
  const { user } = useAuth();
  const addExpense = useExpensesStore((state) => state.addExpense);

  // Today's date in YYYY-MM-DD form — convenient default for the date field.
  const today = new Date().toISOString().split('T')[0];

  const initialValues = {
    title: '',
    amount: '',
    date: today,
    categoryId: '',
    note: '',
  };

  const handleSubmit = async (values) => {
    // Attach the current user's id so the list query filters correctly.
    const result = await addExpense({ ...values, userId: user.id });
    if (result) {
      Alert.alert('Success', 'Expense added.');
      navigation.goBack();
    } else {
      Alert.alert('Error', 'Could not save expense. Please try again.');
    }
  };

  return (
    <ExpenseForm
      initialValues={initialValues}
      onSubmit={handleSubmit}
      submitLabel="Add Expense"
    />
  );
}