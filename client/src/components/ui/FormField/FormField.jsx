import { useId } from 'react';
import styles from './FormField.module.css';

function Field({ label, hint, error, required, className = '', children }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;

  return (
    <div className={`${styles.field} ${className}`}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': message ? messageId : undefined,
        'aria-required': required || undefined,
        className: `${styles.control} ${error ? styles.invalid : ''}`,
      })}
      {message && (
        <p id={messageId} className={error ? styles.error : styles.hint}>
          {message}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, required, className, ...inputProps }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(controlProps) => <input {...inputProps} {...controlProps} />}
    </Field>
  );
}

export function SelectField({ label, hint, error, required, className, options, ...selectProps }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(controlProps) => (
        <select {...selectProps} {...controlProps}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function TextAreaField({ label, hint, error, required, className, ...textareaProps }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(controlProps) => (
        <textarea {...textareaProps} {...controlProps} className={`${controlProps.className} ${styles.textarea}`} />
      )}
    </Field>
  );
}
