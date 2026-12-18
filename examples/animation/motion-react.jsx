import { motion } from 'motion/react';

export const Card = ({ children }) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
    {children}
  </motion.div>
);
