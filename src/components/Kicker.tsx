import './Kicker.css';

interface KickerProps {
  children: string;
  ltr?: boolean;
  className?: string;
}

export function Kicker({ children, ltr = false, className = '' }: KickerProps) {
  return (
    <div className={`kicker ${className}`.trim()}>
      <span className={`kicker-text ${ltr ? 'is-ltr' : ''}`.trim()}>{children}</span>
    </div>
  );
}
