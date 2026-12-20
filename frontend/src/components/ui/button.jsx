import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { components } from '@/config/theme/components';
import { cn } from '@/utils/cn';

const sizeClasses = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-6 text-base',
  icon: 'h-9 w-9 p-0',
};

export const Button = React.forwardRef(
  ({ className, variant = 'primary', size = 'md', asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(
          components.button.base,
          components.button[variant] || components.button.primary,
          sizeClasses[size] || sizeClasses.md,
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
