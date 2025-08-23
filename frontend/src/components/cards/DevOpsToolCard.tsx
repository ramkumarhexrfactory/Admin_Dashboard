// src/components/cards/DevOpsToolCard.tsx

import React from 'react';
import { motion, Transition, Variants } from 'framer-motion';
import { useTheme } from '../../hooks/useTheme';
import { logoMap } from '../../utils/logoMap';

interface DevOpsToolCardProps {
  name: string;
  description: string;
  toolUrl: string;
  logoKey?: string;
  index?: number;
}

const DevOpsToolCard: React.FC<DevOpsToolCardProps> = ({
  name,
  description,
  toolUrl,
  logoKey,
  index = 0,
}) => {
  const { isDarkMode } = useTheme();
  const backendUrlEnv = import.meta.env.VITE_BACKEND_URL;

  const logoSrc = logoKey
    ? logoMap[logoKey.toLowerCase() as keyof typeof logoMap] || `${backendUrlEnv}/uploads/${logoKey}`
    : logoMap.devopsDefault;

  const visibleTransition: Transition = {
    delay: index * 0.15,
    duration: 0.7,
    ease: 'easeInOut',
  };

  const hoverTransition: Transition = {
    type: 'spring',
    stiffness: 300,
  };

  const cardVariants: Variants = {
    hidden: {
      opacity: 0,
      rotateX: 90,
      y: 50,
    },
    visible: {
      opacity: 1,
      rotateX: 0,
      y: 0,
      transition: visibleTransition,
    },
    hover: {
      y: -15,
      transition: hoverTransition,
    },
  };

  const buttonVariants: Variants = {
    hover: {
      backgroundPosition: '100% 50%',
      transition: {
        duration: 0.7,
        ease: 'easeInOut',
      },
    },
    tap: {
      scale: 0.95,
    },
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      whileHover="hover"
      variants={cardVariants}
      style={{ transformStyle: 'preserve-3d' }}
      className={`perspective-1000 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
    >
      <div
        className={`relative h-full p-6 shadow-xl rounded-xl border ${
          isDarkMode ? 'border-gray-700' : 'border-gray-200'
        }`}
      >
        <div className="relative z-10 h-full flex flex-col">
          <div className="flex items-center mb-4">
            <motion.img
              src={logoSrc}
              alt={`${name} Logo`}
              className="w-12 h-12 mr-4"
              onError={(e) => {
                e.currentTarget.src = logoMap.devopsDefault;
              }}
              whileHover={{
                rotate: [0, 10, -10, 0],
                transition: { duration: 0.7 },
              }}
            />
            <motion.h4
              className="text-xl font-bold"
              whileHover={{
                x: 5,
                transition: { type: 'spring', stiffness: 300 },
              }}
            >
              {name}
            </motion.h4>
          </div>
          <motion.p
            className="mb-6 flex-grow"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {description}
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <motion.a
              href={toolUrl}
              target="_blank"
              rel="noopener noreferrer"
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              className="block"
            >
              <button className="w-full py-3 px-6 rounded-lg font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-700 shadow-md">
                <motion.span
                  className="flex items-center justify-center"
                  whileHover={{
                    x: 5,
                    transition: { type: 'spring', stiffness: 400 },
                  }}
                >
                  Access Tool <span className="ml-2 text-xl">→</span>
                </motion.span>
              </button>
            </motion.a>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default DevOpsToolCard;
