import { useId, useState } from 'react';
import { deleteAccount } from '../../../api/authApi.js';
import { useAuth } from '../../../hooks/useAuth.js';
import { focusFirstInvalidField, useForm } from '../../../hooks/useForm.js';
import { useToast } from '../../../hooks/useToast.js';
import { validateDeleteAccountForm } from '../../../utils/validation.js';
import { Alert } from '../../ui/Alert/Alert.jsx';
import { Button } from '../../ui/Button/Button.jsx';
import { Card } from '../../ui/Card/Card.jsx';
import { TextField } from '../../ui/FormField/FormField.jsx';
import { Modal } from '../../ui/Modal/Modal.jsx';
import styles from '../accountForm.module.css';

function DeleteAccountForm({ id, onSubmittingChange, onDeleted }) {
  const { values, setErrors, validateForSubmit, fieldProps, guardSubmit } = useForm({ password: '' }, validateDeleteAccountForm);
  const [formError, setFormError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormError(null);
    if (!validateForSubmit()) {
      requestAnimationFrame(() => focusFirstInvalidField(form));
      return;
    }
    onSubmittingChange(true);
    try {
      await deleteAccount({ password: values.password });
      onDeleted();
    } catch (error) {
      setErrors(error.details ?? {});
      setFormError(error.details?.password ? null : error.message);
      onSubmittingChange(false);
      requestAnimationFrame(() => focusFirstInvalidField(form));
    }
  }

  return (
    <form id={id} className={styles.form} onSubmit={guardSubmit(handleSubmit)} noValidate>
      {formError && <Alert tone="error">{formError}</Alert>}
      <TextField
        label="Your password"
        type="password"
        autoComplete="current-password"
        data-autofocus
        {...fieldProps('password')}
      />
    </form>
  );
}

export function DeleteAccountCard() {
  const { endSession } = useAuth();
  const { showToast } = useToast();
  const formId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function handleDeleted() {
    showToast('Your account and all its applications were deleted.');
    endSession();
  }

  return (
    <Card title="Delete account" subtitle="Danger zone" className={styles.danger}>
      <div className={styles.dangerBody}>
        <p className={styles.dangerText}>
          Permanently delete your account and every application, note and status history in it. This can&apos;t be
          undone.
        </p>
        <Button variant="danger" onClick={() => setIsOpen(true)}>
          Delete account
        </Button>
      </div>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        dismissible={!isDeleting}
        title="Delete your account?"
        description="Enter your password to confirm. Everything will be removed for good."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsOpen(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button type="submit" form={formId} variant="danger" isLoading={isDeleting}>
              Delete forever
            </Button>
          </>
        }
      >
        {isOpen && <DeleteAccountForm id={formId} onSubmittingChange={setIsDeleting} onDeleted={handleDeleted} />}
      </Modal>
    </Card>
  );
}
