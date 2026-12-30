import styles from './Button.module.css';

interface ButtonProps {
  children: React.ReactNode;
  /** primary: main action. yellow: sales action. secondary, stroke, tertiary: from most to least visible companion. */
  variant?: 'primary' | 'yellow' | 'secondary' | 'stroke' | 'tertiary';
  size?: 'md' | 'sm';
  /** For buttons on a dark or photo background. */
  onDark?: boolean;
  href?: string;
  onClick?: (e?: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  target?: '_blank' | '_self' | '_parent' | '_top';
  rel?: string;
  disabled?: boolean;
}

/** The one button style of the site. Primary and yellow carry a chevron that grows into an arrow on hover. */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onDark = false,
  href,
  onClick,
  className = '',
  type = 'button',
  ariaLabel,
  target,
  rel,
  disabled,
}: ButtonProps) {
  const classes = [styles.button, styles[variant], size === 'sm' && styles.sm, onDark && styles.onDark, className]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {/* In its own element, or Google Translate keeps showing the old text when it changes. */}
      <span>{children}</span>
      {(variant === 'primary' || variant === 'yellow') && (
        <svg className={styles.arrow} viewBox="0 0 16 16" aria-hidden="true">
          <path className={styles.line} d="M11 8H-2" />
          <path d="M6 3l5 5-5 5" />
        </svg>
      )}
    </>
  );

  if (href) {
    const isExternal = /^(https?:)?\/\//.test(href);
    return (
      <a
        href={href}
        className={classes}
        aria-label={ariaLabel}
        onClick={onClick}
        target={target ?? (isExternal ? '_blank' : undefined)}
        rel={rel ?? (isExternal ? 'noopener noreferrer' : undefined)}
      >
        {content}
      </a>
    );
  }

  return (
    <button type={type} className={classes} aria-label={ariaLabel} onClick={onClick} disabled={disabled}>
      {content}
    </button>
  );
}
