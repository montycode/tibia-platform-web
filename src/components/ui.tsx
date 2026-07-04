import { cn } from '@/lib/utils';
import type { RespawnStatus } from '@tibia-platform/shared';

const statusColors: Record<RespawnStatus, string> = {
  FREE: 'bg-green-500/20 text-green-400',
  RESERVED: 'bg-orange-500/20 text-orange-400',
  OCCUPIED: 'bg-red-500/20 text-red-400',
  BLOCKED: 'bg-zinc-500/20 text-zinc-400',
};

export function StatusBadge({ status }: { status: RespawnStatus }) {
  return (
    <span className={cn('px-2 py-0.5 rounded text-xs font-medium', statusColors[status])}>
      {status}
    </span>
  );
}

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('bg-[var(--card)] border border-[var(--border)] rounded-lg p-6', className)}>
      {children}
    </div>
  );
}

export function Button({
  children,
  className,
  variant = 'primary',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const variants = {
    primary: 'bg-[var(--primary)] hover:bg-indigo-500 text-white',
    secondary: 'bg-[var(--card)] border border-[var(--border)] hover:bg-zinc-800',
    danger: 'bg-red-600 hover:bg-red-500 text-white',
  };

  return (
    <button
      className={cn(
        'px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
