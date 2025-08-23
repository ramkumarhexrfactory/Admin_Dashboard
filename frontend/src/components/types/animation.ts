
import { Variants } from 'framer-motion';

export type CardVariants = Variants & {
  hidden: {
    opacity: number;
    y?: number;
    rotateX?: number;
    scale?: number;
  };
  visible: {
    opacity: number;
    y?: number;
    rotateX?: number;
    scale?: number;
    transition: {
      delay?: number;
      duration?: number;
      ease?: string | string[];
    };
  };
  hover?: {
    y?: number;
    scale?: number;
    rotate?: number[];
    transition?: {
      type?: string;
      stiffness?: number;
      duration?: number;
      repeat?: number;
      repeatType?: string;
      ease?: string | string[];
    };
  };
};