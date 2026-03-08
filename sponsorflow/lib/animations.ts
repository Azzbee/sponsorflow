/**
 * Animation utilities and variants for Framer Motion and CSS animations
 */

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const slideIn = {
  initial: { x: -20, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: 20, opacity: 0 },
};

export const slideInFromBottom = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: -20, opacity: 0 },
};

export const scaleIn = {
  initial: { scale: 0.95, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.95, opacity: 0 },
};

export const staggerChildren = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const listItem = {
  initial: { x: -10, opacity: 0 },
  animate: { x: 0, opacity: 1 },
};

/**
 * CSS class names for common animations
 */
export const animations = {
  fadeIn: 'animate-in fade-in duration-300',
  slideIn: 'animate-in slide-in-from-left duration-300',
  slideInFromBottom: 'animate-in slide-in-from-bottom duration-300',
  scaleIn: 'animate-in zoom-in-95 duration-300',
  slideOut: 'animate-out slide-out-to-right duration-200',
  fadeOut: 'animate-out fade-out duration-200',
};

/**
 * Transition durations
 */
export const durations = {
  fast: 150,
  normal: 300,
  slow: 500,
};

/**
 * Easing functions
 */
export const easings = {
  easeInOut: [0.4, 0, 0.2, 1],
  easeOut: [0, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
  spring: { type: 'spring', stiffness: 300, damping: 30 },
};

/**
 * Helper to create stagger animation
 */
export function createStagger(delayPerItem: number = 0.1) {
  return {
    animate: {
      transition: {
        staggerChildren: delayPerItem,
      },
    },
  };
}

/**
 * Helper to create slide animation with custom direction
 */
export function createSlide(direction: 'left' | 'right' | 'up' | 'down') {
  const directions = {
    left: { x: -20 },
    right: { x: 20 },
    up: { y: -20 },
    down: { y: 20 },
  };

  return {
    initial: { ...directions[direction], opacity: 0 },
    animate: { x: 0, y: 0, opacity: 1 },
    exit: { ...directions[direction], opacity: 0 },
  };
}
