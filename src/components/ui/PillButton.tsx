import type { AnchorHTMLAttributes, ReactNode } from 'react';

interface PillButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
}

export function PillButton({
  children,
  variant = 'primary',
  className = '',
  ...props
}: PillButtonProps) {
  const variantClasses =
    variant === 'primary'
      ? 'bg-white text-[#1a1a1a] shadow-lg shadow-black/25 hover:bg-white/90'
      : 'border border-white/15 bg-white/5 text-white hover:border-white/30 hover:bg-white/10';

  return (
    <a
      className={`inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold tracking-tight transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </a>
  );
}
