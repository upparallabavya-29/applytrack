import { Spinner } from '../Spinner/Spinner.jsx';
import styles from './Button.module.css';

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  isLoading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...rest
}) {
  const classes = [styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} disabled={disabled || isLoading} aria-busy={isLoading || undefined} {...rest}>
      {isLoading && <Spinner size="sm" tone="current" />}
      {children}
    </button>
  );
}
