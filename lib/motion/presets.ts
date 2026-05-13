import type { Variants } from "framer-motion";

export const pageReveal: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.32,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.055,
    },
  },
};

export const cardReveal: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.26,
      ease: "easeOut",
    },
  },
};

export const softHover = {
  rest: {
    y: 0,
  },
  hover: {
    y: -2,
    transition: {
      duration: 0.16,
      ease: "easeOut",
    },
  },
};

export const softTap = {
  scale: 0.985,
};
