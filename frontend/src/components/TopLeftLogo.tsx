// src/components/TopLeftLogo.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { LogoIcon } from './Logo';

export const TopLeftLogo: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  return (
    <div className="fixed top-4 left-4 z-50">
      <button
        onClick={() => navigate('/')}
        aria-label="Go to Homepage"
        className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full"
      >
        <div className="relative group">
          <LogoIcon className="w-10 h-10 drop-shadow-lg" />
          <div
            className={`absolute inset-0 w-10 h-10 ${
              isDarkMode ? 'bg-blue-400' : 'bg-blue-500'
            } rounded-full blur-md opacity-20 group-hover:opacity-30 transition-opacity`}
          ></div>
        </div>
      </button>
    </div>
  );
};