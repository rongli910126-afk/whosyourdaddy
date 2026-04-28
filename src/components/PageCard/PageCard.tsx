import type { ReactNode } from 'react';
import clsx from './clsx';
import styles from './PageCard.module.css';

interface Props {
  title?: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  noPadding?: boolean;
}

export default function PageCard({
  title,
  description,
  extra,
  children,
  className,
  bodyClassName,
  noPadding,
}: Props) {
  const showHeader = title || description || extra;
  return (
    <section className={clsx(styles.card, className)}>
      {showHeader && (
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            {title && <div className={styles.title}>{title}</div>}
            {description && <div className={styles.desc}>{description}</div>}
          </div>
          {extra && <div className={styles.extra}>{extra}</div>}
        </header>
      )}
      <div className={clsx(noPadding ? styles.bodyFlush : styles.body, bodyClassName)}>
        {children}
      </div>
    </section>
  );
}
