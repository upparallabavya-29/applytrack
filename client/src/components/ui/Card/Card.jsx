import styles from './Card.module.css';

export function Card({ title, subtitle, action, padded = true, className = '', children }) {
  const hasHeader = title || action;
  return (
    <section className={`${styles.card} ${className}`}>
      {hasHeader && (
        <header className={styles.header}>
          <div>
            {title && <h2 className={styles.title}>{title}</h2>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={padded ? styles.body : undefined}>{children}</div>
    </section>
  );
}
