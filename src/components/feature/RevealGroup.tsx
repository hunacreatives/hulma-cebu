import type { ElementType, ReactNode } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

/**
 * A list whose items fade up one after another as it scrolls into view.
 * Renders as `as` (a ul by default) so it can be the grid itself.
 */
export default function RevealGroup({
  as: Tag = 'ul',
  className = '',
  children,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
  return (
    <Tag ref={ref} className={`stagger ${isVisible ? 'is-visible' : ''} ${className}`}>
      {children}
    </Tag>
  );
}
