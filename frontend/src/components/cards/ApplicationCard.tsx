// src/components/cards/ApplicationCard.tsx

import React from 'react';
import { motion, Transition, Variants } from 'framer-motion';
import { useTheme } from '../../hooks/useTheme';
import { logoMap } from '../../utils/logoMap';

interface ApplicationCardProps {
  name: string;
  description: string;
  status: 'Live' | 'Demo' | 'Shared' | 'Public' | 'IoT' | 'IIoT';
  frontendUrl?: string;
  backendUrl?: string;
  socketUrl?: string;
  databaseUrl?: string;
  logoKey?: string;
  index?: number;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({
  name,
  description,
  status,
  frontendUrl,
  backendUrl,
  socketUrl,
  databaseUrl,
  logoKey,
  index = 0,
}) => {
  const { isDarkMode } = useTheme();
  const backendUrlEnv = import.meta.env.VITE_BACKEND_URL;

  // Resolve logo source
  const logoSrc = React.useMemo(() => {
    const key = logoKey?.toLowerCase() as keyof typeof logoMap;
    if (key && logoMap[key]) return logoMap[key];
    if (logoKey) return `${backendUrlEnv}/uploads/${logoKey}`;
    return logoMap.default;
  }, [logoKey, backendUrlEnv]);

  // Status badge color mapping
  const getStatusColor = () => {
    const colors = {
      Live: 'bg-green-500 text-white',
      Demo: 'bg-yellow-500 text-white',
      Shared: 'bg-purple-500 text-white',
      Public: 'bg-blue-500 text-white',
      IoT: 'bg-indigo-500 text-white',
      IIoT: 'bg-pink-500 text-white',
    };
    return colors[status] || 'bg-gray-500 text-white';
  };

  // Animation transitions
  const visibleTransition: Transition = {
    delay: index * 0.1,
    duration: 0.5,
    ease: 'easeOut',
  };

  const hoverTransition: Transition = {
    duration: 0.3,
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: visibleTransition,
    },
    hover: {
      y: -8,
      transition: hoverTransition,
    },
  };

  const buttonVariants: Variants = {
    hover: { scale: 1.05, transition: { duration: 0.2 } },
    tap: { scale: 0.98 },
  };

  const neonVariants: Variants = {
    initial: { opacity: 0, y: 0 },
    hover: {
      opacity: 1,
      y: 4,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  };

  return (
    <div className="relative p-2 h-full">
      <motion.div
        initial="hidden"
        animate="visible"
        whileHover="hover"
        variants={cardVariants}
        className={`relative rounded-xl p-6 shadow-lg h-full flex flex-col ${
          isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}
      >
        {/* Neon Glow Bar */}
        <motion.div
          className="absolute -bottom-2 left-0 right-0 h-1 rounded-full"
          variants={neonVariants}
          initial="initial"
          whileHover="hover"
          style={{
            background: isDarkMode
              ? 'linear-gradient(90deg, rgba(124, 58, 237, 0) 0%, rgba(124, 58, 237, 0.8) 50%, rgba(124, 58, 237, 0) 100%)'
              : 'linear-gradient(90deg, rgba(99, 102, 241, 0) 0%, rgba(99, 102, 241, 0.8) 50%, rgba(99, 102, 241, 0) 100%)',
            boxShadow: isDarkMode
              ? '0 0 8px rgba(139, 92, 246, 0.8), 0 0 16px rgba(124, 58, 237, 0.6)'
              : '0 0 8px rgba(99, 102, 241, 0.8), 0 0 16px rgba(79, 70, 229, 0.6)',
            filter: 'blur(0.5px)',
          }}
        />

        <div className="flex-grow">
          {/* Header with Logo, Name, and Status */}
          <div className="flex items-center mb-4">
            <motion.img
              src={logoSrc}
              alt={name}
              className="w-10 h-10 rounded-lg object-contain"
              onError={(e) => {
                e.currentTarget.src = logoMap.default;
              }}
              whileHover={{ rotate: [0, 5, -5, 0], transition: { duration: 0.6 } }}
            />
            <h4 className="text-xl font-semibold ml-3">{name}</h4>
            <motion.span
              className={`ml-auto inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor()}`}
              whileHover={{ scale: 1.1, transition: { type: 'spring', stiffness: 400 } }}
            >
              {status}
            </motion.span>
          </div>

          {/* Description */}
          <motion.p
            className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {description}
          </motion.p>
        </div>

        {/* Action Buttons */}
        <div className="mt-auto space-y-2">
          {/* Frontend Button */}
          {frontendUrl ? (
            <motion.a
              href={frontendUrl}
              target="_blank"
              rel="noopener noreferrer"
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              <button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white py-2 px-4 rounded-lg shadow-md transition">
                🌐 Web App
              </button>
            </motion.a>
          ) : (
            <div className="h-10"></div>
          )}

          {/* Secondary Links (API, Socket, DB) */}
          {(backendUrl || socketUrl || databaseUrl) && (
            <motion.div
              className="flex flex-wrap gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {backendUrl && (
                <motion.a
                  href={backendUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                >
                  <button className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white py-1.5 px-3 text-sm rounded-lg shadow-sm transition">
                    ⚙️ API
                  </button>
                </motion.a>
              )}
              {socketUrl && (
                <motion.a
                  href={socketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                >
                  <button className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-1.5 px-3 text-sm rounded-lg shadow-sm transition">
                    🔌 Socket
                  </button>
                </motion.a>
              )}
              {databaseUrl && (
                <motion.a
                  href={databaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                >
                  <button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-1.5 px-3 text-sm rounded-lg shadow-sm transition">
                    🗄️ DB
                  </button>
                </motion.a>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ApplicationCard;