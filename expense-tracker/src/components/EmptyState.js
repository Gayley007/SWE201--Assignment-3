// Shown when a list is empty (no data, or filtered to nothing). Encourages
// the user to take an action rather than leaving them staring at a blank screen.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Button from './Button';

export default function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>📭</Text>
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} style={{ marginTop: 16 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  icon: { fontSize: 48, marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '600', color: '#374151', textAlign: 'center' },
  message: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginTop: 6 },
});