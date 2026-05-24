// Shared form UI for creating and editing an expense. The parent screen
// supplies initial values and an onSubmit callback that calls the appropriate
// store action (addExpense or editExpense).

import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useForm } from '../hooks/useForm';
import { useCategoriesStore } from '../store/categoriesStore';
import { required, isPositiveNumber } from '../utils/validation';
import Input from './Input';
import Button from './Button';
import LoadingView from './LoadingView';

export default function ExpenseForm({ initialValues, onSubmit, submitLabel }) {
  const categories = useCategoriesStore((state) => state.items);
  const loadCategories = useCategoriesStore((state) => state.loadCategories);

  useEffect(() => {
    if (categories.length === 0) {
      loadCategories();
    }
  }, [categories.length, loadCategories]);

  const form = useForm({
    initialValues,
    validate: (values) => ({
      title: required(values.title, 'Title'),
      amount: required(values.amount, 'Amount') || isPositiveNumber(values.amount),
      date: required(values.date, 'Date'),
      categoryId: required(values.categoryId, 'Category'),
    }),
    onSubmit: async (values) => {
      // Coerce amount to a number before saving. Strings would also work with
      // JSON Server, but downstream calculations expect numeric.
      await onSubmit({ ...values, amount: Number(values.amount) });
    },
  });

  if (categories.length === 0) {
    return <LoadingView message="Loading categories..." />;
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Input
          label="Title"
          value={form.values.title}
          onChangeText={form.setField('title')}
          onBlur={form.setFieldTouched('title')}
          error={form.errors.title}
          touched={form.touched.title}
          placeholder="e.g. Lunch at cafe"
        />

        <Input
          label="Amount (Nu.)"
          value={String(form.values.amount)}
          onChangeText={form.setField('amount')}
          onBlur={form.setFieldTouched('amount')}
          error={form.errors.amount}
          touched={form.touched.amount}
          placeholder="0.00"
          keyboardType="decimal-pad"
        />

        <Input
          label="Date"
          value={form.values.date}
          onChangeText={form.setField('date')}
          onBlur={form.setFieldTouched('date')}
          error={form.errors.date}
          touched={form.touched.date}
          placeholder="YYYY-MM-DD"
        />

        {/* Category picker as a chip grid. Simpler than installing a picker library. */}
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {categories.map((c) => {
            const isSelected = form.values.categoryId === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                style={[
                  styles.categoryChip,
                  isSelected && { backgroundColor: c.color, borderColor: c.color },
                ]}
                onPress={() => form.setField('categoryId')(c.id)}
              >
                <Text style={[styles.categoryChipText, isSelected && { color: '#fff' }]}>
                  {c.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {form.touched.categoryId && form.errors.categoryId && (
          <Text style={styles.error}>{form.errors.categoryId}</Text>
        )}

        <Input
          label="Note (optional)"
          value={form.values.note}
          onChangeText={form.setField('note')}
          placeholder="Any extra details..."
          multiline
        />

        <Button
          title={submitLabel}
          onPress={form.handleSubmit}
          loading={form.isSubmitting}
          style={{ marginTop: 12 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 6, marginTop: 4 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    marginRight: 8,
    marginBottom: 8,
  },
  categoryChipText: { color: '#374151', fontSize: 13, fontWeight: '500' },
  error: { color: '#dc2626', fontSize: 13, marginTop: -8, marginBottom: 12 },
});