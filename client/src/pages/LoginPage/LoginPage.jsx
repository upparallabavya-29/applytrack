import { useState } from 'react';
import { AuthLayout } from '../../components/layout/AuthLayout/AuthLayout.jsx';
import { Alert } from '../../components/ui/Alert/Alert.jsx';
import { Button } from '../../components/ui/Button/Button.jsx';
import { TextField } from '../../components/ui/FormField/FormField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { focusFirstInvalidField, useForm } from '../../hooks/useForm.js';
import { Link } from '../../router/Link.jsx';
import { validateLoginForm } from '../../utils/validation.js';
import styles from '../authForm.module.css';

export function LoginPage() {
  useDocumentTitle('Log in');
  const { login, notice } = useAuth();
  const { values, setErrors, validateForSubmit, fieldProps, guardSubmit } = useForm({ email: '', password: '' }, validateLoginForm);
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
      await login(values);
    } catch (error) {
      setErrors(error.details ?? {});
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your applications."
      footer={
        <>
          New to ApplyTrack? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={guardSubmit(handleSubmit)} noValidate>
        {formError ? <Alert tone="error">{formError}</Alert> : notice && <Alert tone="info">{notice}</Alert>}
        <TextField label="Email" type="email" autoComplete="email" autoFocus {...fieldProps('email')} />
        <TextField label="Password" type="password" autoComplete="current-password" {...fieldProps('password')} />
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
}
