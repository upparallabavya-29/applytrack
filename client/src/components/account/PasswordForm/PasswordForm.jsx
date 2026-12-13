import { useState } from 'react';
import { changePassword } from '../../../api/authApi.js';
import { useAuth } from '../../../hooks/useAuth.js';
import { focusFirstInvalidField, useForm } from '../../../hooks/useForm.js';
import { useToast } from '../../../hooks/useToast.js';
import { validatePasswordForm } from '../../../utils/validation.js';
import { Alert } from '../../ui/Alert/Alert.jsx';
import { Button } from '../../ui/Button/Button.jsx';
import { Card } from '../../ui/Card/Card.jsx';
import { TextField } from '../../ui/FormField/FormField.jsx';
import styles from '../accountForm.module.css';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

export function PasswordForm({ onChanged }) {
  const { replaceSession } = useAuth();
  const { showToast } = useToast();
  const { values, setErrors, validateForSubmit, fieldProps, guardSubmit } = useForm(EMPTY, validatePasswordForm);
  const [formError, setFormError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormError(null);
    if (!validateForSubmit()) {
      requestAnimationFrame(() => focusFirstInvalidField(form));
      return;
    }
    setIsSaving(true);
    try {
      const session = await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      replaceSession(session);
      showToast('Password changed. Other devices have been signed out.');
      onChanged();
    } catch (error) {
      setErrors(error.details ?? {});
      setFormError(Object.keys(error.details ?? {}).length > 0 ? null : error.message);
      setIsSaving(false);
      requestAnimationFrame(() => focusFirstInvalidField(form));
    }
  }

  return (
    <Card title="Password" subtitle="Changing it signs you out everywhere else">
      <form className={styles.form} onSubmit={guardSubmit(handleSubmit)} noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField label="Current password" type="password" autoComplete="current-password" {...fieldProps('currentPassword')} />
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          {...fieldProps('newPassword')}
        />
        <TextField label="Confirm new password" type="password" autoComplete="new-password" {...fieldProps('confirmPassword')} />
        <div className={styles.actions}>
          <Button type="submit" isLoading={isSaving}>
            Change password
          </Button>
        </div>
      </form>
    </Card>
  );
}
