import { Logo } from '../Logo/Logo.jsx';
import styles from './AuthLayout.module.css';

const HIGHLIGHTS = [
  'Every application, status and link in one place',
  'Follow-up reminders so no lead goes cold',
  'A dashboard that shows your response rate',
];

const PREVIEW_ROWS = [
  { initials: 'NL', company: 'Northwind Labs', role: 'Frontend Intern', status: 'Interview', tone: 'interview' },
  { initials: 'BS', company: 'Bluepeak Systems', role: 'Node.js Developer', status: 'Applied', tone: 'applied' },
  { initials: 'CA', company: 'Cedar Analytics', role: 'MERN Developer', status: 'Offer', tone: 'offer' },
];

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className={styles.page}>
      <aside className={styles.pitch}>
        <Logo />
        <div className={styles.pitchContent}>
          <p className={styles.eyebrow}>Job application tracker</p>
          <h2 className={styles.pitchTitle}>Stay on top of your job search.</h2>
          <ul className={styles.highlights}>
            {HIGHLIGHTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className={styles.preview} aria-hidden="true">
            <div className={styles.previewHeader}>
              <span>Pipeline</span>
              <span className={styles.previewRate}>57% response rate</span>
            </div>
            {PREVIEW_ROWS.map((row) => (
              <div key={row.company} className={styles.previewRow}>
                <span className={styles.previewAvatar}>{row.initials}</span>
                <span className={styles.previewText}>
                  <span className={styles.previewCompany}>{row.company}</span>
                  <span className={styles.previewRole}>{row.role}</span>
                </span>
                <span className={`${styles.previewStatus} ${styles[row.tone]}`}>{row.status}</span>
              </div>
            ))}
          </div>
        </div>
        <p className={styles.pitchFooter}>Built with MongoDB, Express, React and Node.js</p>
      </aside>

      <main className={styles.formSide}>
        <div className={styles.card}>
          <div className={styles.mobileLogo}>
            <Logo />
          </div>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          {children}
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </main>
    </div>
  );
}
