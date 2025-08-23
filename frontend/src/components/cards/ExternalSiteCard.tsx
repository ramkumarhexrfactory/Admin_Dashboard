// src/components/cards/ExternalSiteCard.tsx

import React from 'react';
import { motion, Transition, Variants } from 'framer-motion';
import { useTheme } from '../../hooks/useTheme';
import { logoMap } from '../../utils/logoMap';

interface ExternalSiteCardProps {
  name: string;
  description: string;
  siteUrl: string;
  logoKey?: string;
  index?: number;
}

const ExternalSiteCard: React.FC<ExternalSiteCardProps> = ({
  name,
  description,
  siteUrl,
  logoKey,
  index = 0,
}) => {
  const { isDarkMode } = useTheme();
  const backendUrlEnv = import.meta.env.VITE_BACKEND_URL;

  const logoSrc = logoKey
    ? logoMap[logoKey.toLowerCase() as keyof typeof logoMap] || `${backendUrlEnv}/uploads/${logoKey}`
    : logoMap.externalDefault;

  const visibleTransition: Transition = {
    delay: index * 0.1,
    duration: 0.8,
    type: 'spring',
    stiffness: 60,
    damping: 12,
  };

  const hoverTransition: Transition = {
    duration: 0.5,
    ease: 'easeOut',
  };

  const cardVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 50,
      rotateX: -15,
    },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: visibleTransition,
    },
    hover: {
      y: -10,
      rotateZ: 1,
      boxShadow: isDarkMode
        ? '0 25px 50px -12px rgba(125, 95, 255, 0.25)'
        : '0 25px 50px -12px rgba(99, 102, 241, 0.25)',
      transition: hoverTransition,
    },
  };

  const bubbleVariants: Variants = {
    hover: {
      scale: 1.03,
      transition: {
        duration: 0.3,
      },
    },
  };

  const buttonVariants: Variants = {
    hover: {
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
      y: -3,
      transition: {
        duration: 0.3,
        type: 'spring',
        stiffness: 400,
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
      className={`relative rounded-2xl p-6 ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      } shadow-lg overflow-hidden`}
    >
      <motion.div variants={bubbleVariants} whileHover="hover" className="relative z-10">
        <div className="flex items-center mb-4">
          <motion.img
            src={logoSrc}
            alt={`${name} Logo`}
            className="w-12 h-12 mr-4 rounded-full shadow-inner"
            onError={(e) => {
              e.currentTarget.src = logoMap.externalDefault;
            }}
            whileHover={{
              rotate: 360,
              transition: { duration: 1 },
            }}
          />
          <motion.h4
            className="text-xl font-bold"
            whileHover={{
              scale: 1.05,
              transition: { type: 'spring', stiffness: 400 },
            }}
          >
            {name}
          </motion.h4>
        </div>
        <motion.p
          className="mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {description}
        </motion.p>
        <motion.a
          href={siteUrl}
          target="_blank"
          rel="noopener noreferrer"
          variants={buttonVariants}
          whileHover="hover"
          whileTap="tap"
          className="block"
        >
          <button className="w-full py-3 px-6 rounded-full font-medium text-white bg-gradient-to-br from-purple-500 to-indigo-600 shadow-md">
            <motion.span
              className="flex items-center justify-center"
              whileHover={{
                x: 5,
                transition: { type: 'spring', stiffness: 400 },
              }}
            >
              Visit Site <span className="ml-2 text-xl">↗</span>
            </motion.span>
          </button>
        </motion.a>
      </motion.div>
    </motion.div>
  );
};

export default ExternalSiteCard;
