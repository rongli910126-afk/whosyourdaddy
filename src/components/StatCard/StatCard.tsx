import type { ReactNode } from 'react';
import clsx from '../PageCard/clsx';
import styles from './StatCard.module.css';

interface Props {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: 'primary' | 'success' | 'warning' | 'danger';
}

export default function StatCard({ label, value, hint, icon, tone = 'primary' }: Props) {
  return (
    <div className={clsx(styles.stat, styles[tone])}>
      <div className={styles.iconWrap}>{icon}</div>
      <div className={styles.body}>
        <div className={styles.label}>{label}</div>
        <div className={styles.value}>{value}</div>
        {hint && <div className={styles.hint}>{hint}</div>}
      </div>
    </div>
  );
}
