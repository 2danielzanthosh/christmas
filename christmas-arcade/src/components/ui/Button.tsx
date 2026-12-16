'use client';

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'gold' | 'green' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'touch';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center font-bold rounded-xl
      transition-all duration-200 ease-out
      focus:outline-none focus:ring-4 focus:ring-offset-2
      disabled:opacity-50 disabled:cursor-not-allowed
      active:scale-[0.98]
      touch-manipulation
      select-none
    `;

    const variants = {
      primary: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-lg shadow-red-600/30',
      secondary: 'bg-gray-800 text-white hover:bg-gray-900 focus:ring-gray-600 shadow-lg shadow-gray-800/30',
      danger: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500 shadow-lg shadow-rose-600/30',
      gold: 'bg-amber-500 text-gray-900 hover:bg-amber-400 focus:ring-amber-400 shadow-lg shadow-amber-500/40',
      green: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 shadow-lg shadow-green-600/30',
      outline: 'border-3 border-gray-700 text-gray-900 hover:bg-gray-100 focus:ring-gray-500 bg-white',
    };

    const sizes = {
      sm: 'px-4 py-2 text-sm gap-1.5 min-h-[40px]',
      md: 'px-6 py-3 text-base gap-2 min-h-[48px]',
      lg: 'px-8 py-4 text-lg gap-2.5 min-h-[56px]',
      xl: 'px-10 py-5 text-xl gap-3 min-h-[64px]',
      touch: 'px-12 py-6 text-2xl gap-4 min-h-[80px]',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], fullWidth && 'w-full', className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          <>
            {icon && iconPosition === 'left' && <span className="flex-shrink-0">{icon}</span>}
            <span>{children}</span>
            {icon && iconPosition === 'right' && <span className="flex-shrink-0">{icon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';