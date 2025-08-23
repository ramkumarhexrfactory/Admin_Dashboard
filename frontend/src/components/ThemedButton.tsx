// src/components/ThemedButton.tsx
import React from 'react';
import { useTheme } from '../hooks/useTheme';

interface ThemedButtonProps {
  onClick: () => void;
  id?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
}

export const ThemedButton: React.FC<ThemedButtonProps> = ({
  onClick,
  icon,
  children,
  variant = 'primary',
  fullWidth = false,
}) => {
  const { isDarkMode } = useTheme();

  const baseClasses =
    'inline-flex items-center space-x-2 px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all';
  const widthClass = fullWidth ? 'w-full justify-center' : '';
  const variantClasses = {
    primary: isDarkMode
      ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
      : 'bg-indigo-500 hover:bg-indigo-600 text-white',
    secondary: isDarkMode
      ? 'bg-blue-600 hover:bg-blue-700 text-white'
      : 'bg-blue-500 hover:bg-blue-600 text-white',
    danger: isDarkMode
      ? 'bg-red-600 hover:bg-red-700 text-white'
      : 'bg-red-500 hover:bg-red-600 text-white',
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${widthClass}`}
    >
      {icon && icon}
      <span>{children}</span>
    </button>
  );
};