import { useState } from 'react';
import { DeleteAccountCard } from '../../components/account/DeleteAccountCard/DeleteAccountCard.jsx';
import { PasswordForm } from '../../components/account/PasswordForm/PasswordForm.jsx';
import { ProfileForm } from '../../components/account/ProfileForm/ProfileForm.jsx';
import { PageHeader } from '../../components/layout/PageHeader/PageHeader.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  useDocumentTitle('Account settings');
  const [passwordFormKey, setPasswordFormKey] = useState(0);

  return (
    <>
      <PageHeader title="Account settings" description="Manage your profile, password and account." />
      <div className={styles.grid}>
        <ProfileForm />
        <PasswordForm key={passwordFormKey} onChanged={() => setPasswordFormKey((key) => key + 1)} />
        <div className={styles.full}>
          <DeleteAccountCard />
        </div>
      </div>
    </>
  );
}
