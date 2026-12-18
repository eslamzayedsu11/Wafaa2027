import type { CSSProperties, ReactNode } from 'react';
import { useReveal } from '../hooks/useReveal';

interface RevealProps {
  children: ReactNode;
  index?: number;
  mode?: 'up' | 'blur';
  className?: string;
  enabled?: boolean;
  as?: 'div' | 'p' | 'li' | 'section';
  style?: CSSProperties;
}

export function Reveal({
  children,
  index = 0,
  mode = 'up',
  className = '',
  enabled = true,
  as = 'div',
  style,
}: RevealProps) {
  const [ref] = useReveal<HTMLElement>({ enabled });
  const Tag = as;
  return (
    <Tag
      ref={ref as never}
      data-reveal={mode === 'blur' ? 'blur' : ''}
      className={className}
      style={{ '--i': index, ...style } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
