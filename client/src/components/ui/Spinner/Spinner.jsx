import styles from './Spinner.module.css';

export function Spinner({ size = 'md', tone = 'primary', label }) {
  return (
    <span
      className={`${styles.spinner} ${styles[size]} ${styles[tone]}`}
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
    >
      {label && <span className="visually-hidden">{label}</span>}
    </span>
  );
}
