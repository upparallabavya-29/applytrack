import { Button } from '../../ui/Button/Button.jsx';
import { Spinner } from '../../ui/Spinner/Spinner.jsx';
import { Logo } from '../Logo/Logo.jsx';
import styles from './FullPageStatus.module.css';

export function FullPageStatus({ error, onRetry }) {
  return (
    <div className={styles.page}>
      <Logo />
      {error ? (
        <div className={styles.error} role="alert">
          <p className={styles.message}>{error}</p>
          <Button onClick={onRetry}>Try again</Button>
        </div>
      ) : (
        <Spinner size="lg" label="Loading your workspace" />
      )}
    </div>
  );
}
