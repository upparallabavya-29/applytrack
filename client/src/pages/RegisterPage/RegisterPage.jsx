import { useState } from 'react';
import { AuthLayout } from '../../components/layout/AuthLayout/AuthLayout.jsx';
import { Alert } from '../../components/ui/Alert/Alert.jsx';
import { Button } from '../../components/ui/Button/Button.jsx';
import { TextField } from '../../components/ui/FormField/FormField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { focusFirstInvalidField, useForm } from '../../hooks/useForm.js';
import { Link } from '../../router/Link.jsx';
import { validateRegisterForm } from '../../utils/validation.js';
import styles from '../authForm.module.css';

const INITIAL_VALUES = { name: '', email: '', password: '', confirmPassword: '' };

export function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const { values, setErrors, validateForSubmit, fieldProps, guardSubmit } = useForm(INITIAL_VALUES, validateRegisterForm);
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormError(null);
    if (!validateForSubmit()) {
      requestAnimationFrame(() => focusFirstInvalidField(form));
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ name: values.name, email: values.email, password: values.password });
    } catch (error) {
      setErrors(error.details ?? {});
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking your job applications in minutes."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={guardSubmit(handleSubmit)} noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField label="Full name" autoComplete="name" autoFocus maxLength={60} {...fieldProps('name')} />
        <TextField label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          {...fieldProps('password')}
        />
        <TextField label="Confirm password" type="password" autoComplete="new-password" {...fieldProps('confirmPassword')} />
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
