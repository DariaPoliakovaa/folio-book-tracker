import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'subtle' | 'dark';
  className?: string;
}

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  const variants = {
    default: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    subtle: 'bg-transparent text-zinc-500 border-zinc-200',
    dark: 'bg-zinc-900 text-zinc-50 border-zinc-900',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}