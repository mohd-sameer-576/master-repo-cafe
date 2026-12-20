import { components } from '@/config/theme/components';
import { cn } from '@/utils/cn';

export function Badge({ className, variant = 'default', ...props }) {
  return (
    <span
      className={cn(
        components.badge.base,
        components.badge[variant] || components.badge.default,
        className
      )}
      {...props}
    />
  );
}
