import { motion } from 'framer-motion';
import { fadeInUp } from './motionVariants';

export default function SectionTitle({ eyebrow, title, text, className = '' }) {
  return (
    <motion.div variants={fadeInUp} className={`section-heading ${className}`.trim()}>
      <span>{eyebrow}</span>
      <h2>{title}</h2>
      <p>{text}</p>
    </motion.div>
  );
}
