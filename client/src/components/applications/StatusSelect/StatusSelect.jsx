import { useState } from 'react';
import { APPLICATION_STATUSES } from '../../../constants/application.js';
import styles from './StatusSelect.module.css';

export function StatusSelect({ value, onChange, busy = false, label, ref }) {
  const [pending, setPending] = useState(null);
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setPending(null);
  }
  const shown = pending ?? value;

  async function handleChange(event) {
    if (busy) return;
    const next = event.target.value;
    setPending(next);
    if ((await onChange(next)) === false) setPending(null);
  }

  return (
    <select
      ref={ref}
      className={`${styles.select} ${styles[shown] ?? ''}`}
      value={shown}
      onChange={handleChange}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      aria-label={label}
    >
      {APPLICATION_STATUSES.map((status) => (
        <option key={status.value} value={status.value}>
          {status.label}
        </option>
      ))}
    </select>
  );
}
