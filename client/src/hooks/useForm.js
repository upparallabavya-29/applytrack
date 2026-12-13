import { useRef, useState } from 'react';

export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const isSubmittingRef = useRef(false);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    if (hasTriedSubmit) setErrors(validate(nextValues));
  }

  function validateForSubmit() {
    setHasTriedSubmit(true);
    const nextErrors = validate(values);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function fieldProps(name) {
    return { name, value: values[name], onChange: handleChange, error: errors[name] };
  }

  function guardSubmit(handleSubmit) {
    return async (event) => {
      event.preventDefault();
      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;
      try {
        await handleSubmit(event);
      } finally {
        isSubmittingRef.current = false;
      }
    };
  }

  return { values, errors, setErrors, handleChange, validateForSubmit, fieldProps, guardSubmit };
}

export function focusFirstInvalidField(formElement) {
  formElement?.querySelector('[aria-invalid="true"]')?.focus();
}
