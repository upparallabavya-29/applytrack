import { useState } from 'react';
import { APPLICATION_STATUSES, FIELD_LIMITS, JOB_TYPES } from '../../../constants/application.js';
import { focusFirstInvalidField, useForm } from '../../../hooks/useForm.js';
import { formValuesToPayload } from '../../../utils/format.js';
import { validateApplicationForm } from '../../../utils/validation.js';
import { Alert } from '../../ui/Alert/Alert.jsx';
import { SelectField, TextAreaField, TextField } from '../../ui/FormField/FormField.jsx';
import styles from './ApplicationForm.module.css';

export function ApplicationForm({ id, initialValues, onSubmit, onSubmittingChange }) {
  const { values, setErrors, validateForSubmit, fieldProps, guardSubmit } = useForm(initialValues, validateApplicationForm);
  const [formError, setFormError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormError(null);
    if (!validateForSubmit()) {
      requestAnimationFrame(() => focusFirstInvalidField(form));
      return;
    }

    onSubmittingChange?.(true);
    try {
      await onSubmit(formValuesToPayload(values));
    } catch (error) {
      setErrors(error.details ?? {});
      setFormError(error.message);
      onSubmittingChange?.(false);
    }
  }

  return (
    <form id={id} className={styles.form} onSubmit={guardSubmit(handleSubmit)} noValidate>
      {formError && <Alert tone="error">{formError}</Alert>}

      <div className={styles.grid}>
        <TextField
          label="Company"
          required
          data-autofocus
          maxLength={FIELD_LIMITS.company}
          placeholder="e.g. Frigga Cloud"
          autoComplete="organization"
          {...fieldProps('company')}
        />
        <TextField
          label="Role"
          required
          maxLength={FIELD_LIMITS.role}
          placeholder="e.g. Software Developer Intern"
          {...fieldProps('role')}
        />
        <SelectField label="Status" options={APPLICATION_STATUSES} {...fieldProps('status')} />
        <SelectField label="Job type" options={JOB_TYPES} {...fieldProps('jobType')} />
        <TextField
          label="Location"
          maxLength={FIELD_LIMITS.location}
          placeholder="City, Remote or Hybrid"
          {...fieldProps('location')}
        />
        <TextField
          label="Job link"
          type="url"
          inputMode="url"
          maxLength={FIELD_LIMITS.jobUrl}
          placeholder="https://"
          {...fieldProps('jobUrl')}
        />
        <TextField label="Minimum salary" type="number" min="0" step="1" inputMode="numeric" {...fieldProps('salaryMin')} />
        <TextField label="Maximum salary" type="number" min="0" step="1" inputMode="numeric" {...fieldProps('salaryMax')} />
        <TextField label="Applied on" type="date" {...fieldProps('appliedDate')} />
        <TextField
          label="Follow up on"
          type="date"
          hint="Shown on your dashboard until the application is closed."
          {...fieldProps('followUpDate')}
        />
        <TextAreaField
          label="Notes"
          className={styles.fullWidth}
          maxLength={FIELD_LIMITS.notes}
          placeholder="Interview prep, contacts, next steps…"
          hint={`${values.notes.length}/${FIELD_LIMITS.notes} characters`}
          {...fieldProps('notes')}
        />
      </div>
    </form>
  );
}
