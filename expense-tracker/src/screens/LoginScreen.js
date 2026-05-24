// Login screen. Uses the useForm hook for field state and validation,
// and the useAuth hook to trigger the login action on the auth store.

import React from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useForm } from '../hooks/useForm';
import { useAuth } from '../hooks/useAuth';
import { required, isEmail } from '../utils/validation';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorBanner from '../components/ErrorBanner';

export default function LoginScreen({ navigation }) {
  const { login, isLoading, error, clearError } = useAuth();

  const form = useForm({
    initialValues: { email: '', password: '' },
    // Validate runs on submit and after every change. Return an object whose
    // keys match the field names, with an error string (or null) per field.
    validate: (values) => ({
      email: required(values.email, 'Email') || isEmail(values.email),
      password: required(values.password, 'Password'),
    }),
    // Called only if validation passes. Returns to the auth store, which
    // flips token state; navigation will then auto-switch to the main app.
    onSubmit: async (values) => {
      await login(values.email.trim(), values.password);
    },
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to track your expenses</Text>

        <ErrorBanner message={error} onDismiss={clearError} />

        <Input
          label="Email"
          value={form.values.email}
          onChangeText={form.setField('email')}
          onBlur={form.setFieldTouched('email')}
          error={form.errors.email}
          touched={form.touched.email}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input
          label="Password"
          value={form.values.password}
          onChangeText={form.setField('password')}
          onBlur={form.setFieldTouched('password')}
          error={form.errors.password}
          touched={form.touched.password}
          placeholder="Your password"
          secureTextEntry
        />

        <Button
          title="Sign In"
          onPress={form.handleSubmit}
          loading={isLoading}
          style={{ marginTop: 8 }}
        />

        <Button
          title="Create an account"
          variant="secondary"
          onPress={() => navigation.navigate('Signup')}
          style={{ marginTop: 10 }}
        />

        <Text style={styles.hint}>
          Demo account: demo@test.com / demo123
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: '#111827', marginBottom: 6 },
  subtitle: { fontSize: 16, color: '#6b7280', marginBottom: 24 },
  hint: {
    marginTop: 24,
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 13,
  },
});