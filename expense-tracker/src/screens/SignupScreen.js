// Signup screen. Mirrors LoginScreen's structure; the only differences are
// the extra "name" and "confirm password" fields and the action it calls.

import React from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useForm } from '../hooks/useForm';
import { useAuth } from '../hooks/useAuth';
import { required, isEmail, minLength } from '../utils/validation';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorBanner from '../components/ErrorBanner';

export default function SignupScreen({ navigation }) {
  const { signup, isLoading, error, clearError } = useAuth();

  const form = useForm({
    initialValues: { name: '', email: '', password: '', confirm: '' },
    validate: (values) => ({
      name: required(values.name, 'Name'),
      email: required(values.email, 'Email') || isEmail(values.email),
      password:
        required(values.password, 'Password') ||
        minLength(values.password, 6, 'Password'),
      // Cross-field validation: confirm must match password.
      confirm:
        required(values.confirm, 'Confirm password') ||
        (values.confirm !== values.password ? 'Passwords do not match' : null),
    }),
    onSubmit: async (values) => {
      await signup(values.name.trim(), values.email.trim(), values.password);
    },
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Start tracking your expenses</Text>

        <ErrorBanner message={error} onDismiss={clearError} />

        <Input
          label="Name"
          value={form.values.name}
          onChangeText={form.setField('name')}
          onBlur={form.setFieldTouched('name')}
          error={form.errors.name}
          touched={form.touched.name}
          placeholder="Jane Doe"
          autoCapitalize="words"
        />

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
          placeholder="At least 6 characters"
          secureTextEntry
        />

        <Input
          label="Confirm Password"
          value={form.values.confirm}
          onChangeText={form.setField('confirm')}
          onBlur={form.setFieldTouched('confirm')}
          error={form.errors.confirm}
          touched={form.touched.confirm}
          placeholder="Repeat password"
          secureTextEntry
        />

        <Button
          title="Create Account"
          onPress={form.handleSubmit}
          loading={isLoading}
          style={{ marginTop: 8 }}
        />

        <Button
          title="Back to Sign In"
          variant="secondary"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 10 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: '#111827', marginBottom: 6 },
  subtitle: { fontSize: 16, color: '#6b7280', marginBottom: 24 },
});