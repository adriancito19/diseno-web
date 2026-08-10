import { m, useReducedMotion } from 'motion/react';
import './PageTransition.css';

const DEFAULT_VARIANTS = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

const REDUCED_MOTION_VARIANTS = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const PageTransition = ({ children }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <m.div
      className="page-transition"
      variants={shouldReduceMotion ? REDUCED_MOTION_VARIANTS : DEFAULT_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{
        duration: shouldReduceMotion ? 0.1 : 0.26,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </m.div>
  );
};

export default PageTransition;
