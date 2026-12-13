import { getInitials } from '../../../utils/format.js';
import styles from './CompanyAvatar.module.css';

const PALETTES = ['stone', 'blue', 'teal', 'amber', 'rose', 'slate'];

function paletteFor(name) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return PALETTES[hash % PALETTES.length];
}

export function CompanyAvatar({ name = '', size = 'md' }) {
  const initials = getInitials(name.replace(/[^\p{L}\p{N}\s]/gu, ' '));
  return (
    <span className={`${styles.avatar} ${styles[size]} ${styles[paletteFor(name)]}`} aria-hidden="true">
      {initials}
    </span>
  );
}
