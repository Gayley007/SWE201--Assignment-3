// Labeled text input with built-in error message display. Pairs with the
// useForm hook: pass form.values[name], form.setField(name), form.errors[name].

import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

export default function Input({
  label,
  value,
  onChangeText,
  onBlur,
  error,
  touched,
  placeholder,
  secureTextEntry,
  keyboardType,
  multiline,
  autoCapitalize = 'sentences',
}) {
  const showError = touched && error;
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={autoCapitalize}
        style={[styles.input, showError && styles.inputError, multiline && styles.multiline]}
      />
      {showError && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#111827',
  },
  inputError: { borderColor: '#dc2626' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  error: { color: '#dc2626', fontSize: 13, marginTop: 4 },
});