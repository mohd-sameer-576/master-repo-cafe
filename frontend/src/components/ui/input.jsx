import * as React from 'react';
import { components } from '@/config/theme/components';
import { cn } from '@/utils/cn';

export const Input = React.forwardRef(({ className, type = 'text', ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(components.input.base, className)}
    {...props}
  />
));
Input.displayName = 'Input';

export const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('text-sm font-medium text-[var(--color-text-primary)] leading-none', className)}
    {...props}
  />
));
Label.displayName = 'Label';
