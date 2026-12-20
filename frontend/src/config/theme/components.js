/**
 * Centralized Component Style Configurations
 * All reusable UI components reference these classes/tokens.
 */

export const components = {
  button: {
    base: 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
    primary: 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)] shadow-[var(--shadow-button)] rounded-[var(--radius-button)]',
    secondary: 'bg-[var(--color-secondary)] text-[var(--color-secondary-foreground)] hover:bg-[var(--color-secondary-hover)] border border-[var(--color-border)] rounded-[var(--radius-button)]',
    accent: 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)] hover:bg-[var(--color-accent-hover)] shadow-[var(--shadow-button)] rounded-[var(--radius-button)]',
    outline: 'border border-[var(--color-border)] bg-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] rounded-[var(--radius-button)]',
    ghost: 'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] hover:text-[var(--color-text-primary)] rounded-[var(--radius-button)]',
    danger: 'bg-[var(--color-error)] text-white hover:opacity-90 rounded-[var(--radius-button)]',
  },
  input: {
    base: 'flex h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-input-focus-border)] disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
  },
  select: {
    trigger: 'flex h-10 w-full items-center justify-between rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-input-focus-border)]',
    content: 'z-50 min-w-[8rem] overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-dropdown-background)] text-[var(--color-text-primary)] shadow-[var(--shadow-dropdown)]',
  },
  card: {
    base: 'rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-card-background)] text-[var(--color-card-foreground)] shadow-[var(--shadow-card)]',
    header: 'flex flex-col space-y-1.5 p-[var(--spacing-card)]',
    content: 'p-[var(--spacing-card)] pt-0',
  },
  table: {
    wrapper: 'w-full overflow-auto rounded-[var(--radius-card)] border border-[var(--color-table-border)] bg-[var(--color-card-background)]',
    header: 'bg-[var(--color-table-header-bg)] text-[var(--color-table-header-text)] text-xs font-semibold uppercase tracking-wider',
    row: 'border-b border-[var(--color-table-border)] transition-colors hover:bg-[var(--color-table-row-hover)]',
    cell: 'px-4 py-3 text-sm text-[var(--color-text-primary)]',
  },
  modal: {
    overlay: 'fixed inset-0 z-50 bg-black/50 backdrop-blur-xs',
    content: 'fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] rounded-[var(--radius-modal)] border border-[var(--color-border)] bg-[var(--color-modal-background)] p-6 text-[var(--color-text-primary)] shadow-[var(--shadow-modal)]',
  },
  dropdown: {
    content: 'z-50 min-w-[10rem] overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-dropdown-background)] p-1 text-[var(--color-text-primary)] shadow-[var(--shadow-dropdown)]',
    item: 'relative flex cursor-pointer select-none items-center rounded-[var(--radius-sm)] px-2.5 py-2 text-sm outline-none transition-colors hover:bg-[var(--color-hover)]',
  },
  badge: {
    base: 'inline-flex items-center rounded-[var(--radius-badge)] px-2.5 py-0.5 text-xs font-semibold transition-colors',
    default: 'bg-[var(--color-secondary)] text-[var(--color-text-primary)]',
    primary: 'bg-[var(--color-active-nav-bg)] text-[var(--color-active-nav-text)]',
    success: 'bg-[var(--color-success-bg)] text-[var(--color-success-fg)]',
    warning: 'bg-[var(--color-warning-bg)] text-[var(--color-warning-fg)]',
    error: 'bg-[var(--color-error-bg)] text-[var(--color-error-fg)]',
    info: 'bg-[var(--color-info-bg)] text-[var(--color-info-fg)]',
  },
  sidebar: {
    container: 'bg-[var(--color-sidebar-background)] text-[var(--color-sidebar-foreground)] border-r border-[var(--color-border)] shadow-[var(--shadow-sidebar)]',
    item: 'flex items-center gap-3 rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium transition-colors',
    itemActive: 'bg-[var(--color-active-nav-bg)] text-[var(--color-active-nav-text)] font-semibold',
    itemInactive: 'text-[var(--color-sidebar-foreground)] hover:bg-[var(--color-hover)] hover:text-[var(--color-text-primary)]',
  },
  tabs: {
    list: 'inline-flex items-center rounded-[var(--radius-button)] bg-[var(--color-secondary)] p-1 border border-[var(--color-border)]',
    trigger: 'inline-flex items-center justify-center rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] transition-all data-[state=active]:bg-[var(--color-card-background)] data-[state=active]:text-[var(--color-text-primary)] data-[state=active]:shadow-sm',
  },
};

export default components;
