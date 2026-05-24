// A single row in the expenses list. Shows title, amount, category badge,
// and date. Tappable — navigates to the detail screen.

import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useCategoriesStore } from '../store/categoriesStore';

export default function ExpenseListItem({ expense, onPress }) {
  // Look up the category by id to display its name + color badge.
  const category = useCategoriesStore((state) => state.getCategoryById(expense.categoryId));

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.left}>
        <Text style={styles.title} numberOfLines={1}>{expense.title}</Text>
        <View style={styles.metaRow}>
          {category && (
            <View style={[styles.badge, { backgroundColor: category.color }]}>
              <Text style={styles.badgeText}>{category.name}</Text>
            </View>
          )}
          <Text style={styles.date}>{expense.date}</Text>
        </View>
      </View>
      <Text style={styles.amount}>Nu. {Number(expense.amount).toFixed(2)}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#fff',
  },
  left: { flex: 1, marginRight: 12 },
  title: { fontSize: 16, fontWeight: '600', color: '#111827' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginRight: 8 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  date: { fontSize: 12, color: '#6b7280' },
  amount: { fontSize: 16, fontWeight: '700', color: '#111827' },
});