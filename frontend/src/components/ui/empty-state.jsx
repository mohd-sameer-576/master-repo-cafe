import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[var(--color-text-muted)]">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</h4>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-[var(--color-text-secondary)]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
