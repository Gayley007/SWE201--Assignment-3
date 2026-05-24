// Horizontal scrollable strip of category filter chips. Tapping a chip
// filters the expenses list; tapping the active chip clears the filter.

import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useCategoriesStore } from '../store/categoriesStore';
import { useExpensesStore } from '../store/expensesStore';

export default function CategoryFilter() {
  const categories = useCategoriesStore((state) => state.items);
  const activeId = useExpensesStore((state) => state.filterCategoryId);
  const setFilter = useExpensesStore((state) => state.setFilterCategoryId);
  const clearFilter = useExpensesStore((state) => state.clearFilter);

  const onPress = (id) => {
    // Tapping the active chip clears the filter; otherwise apply it.
    if (activeId === id) clearFilter();
    else setFilter(id);
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <TouchableOpacity
        style={[styles.chip, !activeId && styles.chipActive]}
        onPress={clearFilter}
      >
        <Text style={[styles.chipText, !activeId && styles.chipTextActive]}>All</Text>
      </TouchableOpacity>
      {categories.map((c) => {
        const isActive = activeId === c.id;
        return (
          <TouchableOpacity
            key={c.id}
            style={[
              styles.chip,
              isActive && { backgroundColor: c.color, borderColor: c.color },
            ]}
            onPress={() => onPress(c.id)}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {c.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { color: '#374151', fontSize: 13, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
});