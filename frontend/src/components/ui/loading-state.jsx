import { Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-[var(--color-text-secondary)]">
      <Loader2 className="h-7 w-7 animate-spin text-[var(--color-primary)] mb-2" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
