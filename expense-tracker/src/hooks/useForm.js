// Reusable form hook. Manages field values, validation, touched state, and
// submission. Eliminates the repetitive useState-per-field pattern in every
// form screen (login, signup, create expense, edit expense).
//
// Usage:
//   const form = useForm({
//     initialValues: { title: '', amount: '' },
//     validate: (values) => {
//       const errors = {};
//       if (!values.title) errors.title = 'Title is required';
//       if (!values.amount) errors.amount = 'Amount is required';
//       return errors;
//     },
//     onSubmit: async (values) => { /* call store action */ },
//   });
//
//   <TextInput value={form.values.title} onChangeText={form.setField('title')} />
//   {form.touched.title && form.errors.title && <Text>{form.errors.title}</Text>}
//   <Button onPress={form.handleSubmit} disabled={form.isSubmitting} />

import { useState, useCallback } from 'react';

export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Returns a setter for a specific field. Curried so it can be passed
  // straight to TextInput's onChangeText prop:
  //   <TextInput onChangeText={setField('title')} />
  const setField = useCallback(
    (name) => (value) => {
      setValues((prev) => ({ ...prev, [name]: value }));
      // Live-clear the error for this field as the user types so the message
      // doesn't linger after they've fixed the input.
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
    []
  );

  // Marks a field as touched (typically called from TextInput's onBlur).
  // We only show validation errors for touched fields, so initial render
  // doesn't bombard the user with "required" on every empty field.
  const setFieldTouched = useCallback(
    (name) => () => {
      setTouched((prev) => ({ ...prev, [name]: true }));
    },
    []
  );

  // Reset back to initial values (e.g., after successful submit).
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  // Validates and calls onSubmit. Mark all fields touched on submit so errors
  // appear even if the user never blurred each field.
  const handleSubmit = useCallback(async () => {
    const validationErrors = validate ? validate(values) : {};
    setErrors(validationErrors);

    // Touch all fields so all errors are now visible.
    const allTouched = Object.keys(values).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);

    // If any field has an error, abort submission.
    const hasErrors = Object.values(validationErrors).some((v) => v);
    if (hasErrors) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validate, onSubmit]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    setField,
    setFieldTouched,
    handleSubmit,
    reset,
  };
}