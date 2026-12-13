import { useState } from 'react';
import { updateProfile } from '../../../api/authApi.js';
import { useAuth } from '../../../hooks/useAuth.js';
import { focusFirstInvalidField, useForm } from '../../../hooks/useForm.js';
import { useToast } from '../../../hooks/useToast.js';
import { validateProfileForm } from '../../../utils/validation.js';
import { Alert } from '../../ui/Alert/Alert.jsx';
import { Button } from '../../ui/Button/Button.jsx';
import { Card } from '../../ui/Card/Card.jsx';
import { TextField } from '../../ui/FormField/FormField.jsx';
import styles from '../accountForm.module.css';

export function ProfileForm() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const { values, setErrors, validateForSubmit, fieldProps, guardSubmit } = useForm({ name: user.name }, validateProfileForm);
  const [formError, setFormError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const isUnchanged = values.name.trim() === user.name;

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
      updateUser(await updateProfile({ name: values.name.trim() }));
      showToast('Profile saved.');
    } catch (error) {
      setErrors(error.details ?? {});
      setFormError(Object.keys(error.details ?? {}).length > 0 ? null : error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card title="Profile" subtitle="How your name appears in ApplyTrack">
      <form className={styles.form} onSubmit={guardSubmit(handleSubmit)} noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}
        <TextField label="Full name" autoComplete="name" maxLength={60} {...fieldProps('name')} />
        <div className={styles.readOnly}>
          <span className={styles.readOnlyLabel}>Email</span>
          <span className={styles.readOnlyValue}>{user.email}</span>
          <span className={styles.readOnlyHint}>Your email is your login, so it can&apos;t be changed.</span>
        </div>
        <div className={styles.actions}>
          <Button type="submit" isLoading={isSaving} disabled={isUnchanged}>
            Save profile
          </Button>
        </div>
      </form>
    </Card>
  );
}
