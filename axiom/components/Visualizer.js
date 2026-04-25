// components/Visualizer.js
import { motion, AnimatePresence } from 'framer-motion';

export default function Visualizer({ value, mode, inputs }) {
  const count = Math.min(Math.max(0, Math.floor(value)), 100); // Cap at 100 for performance
  const atoms = Array.from({ length: count });

  // Logic for the Multiplication Grid
  const gridCols = mode === '*' && inputs ? inputs.b : Math.ceil(Math.sqrt(count));

  return (
    <motion.div 
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-800 flex flex-wrap justify-center gap-1"
      style={{
        display: mode === '*' ? 'grid' : 'flex',
        gridTemplateColumns: mode === '*' ? `repeat(${gridCols}, minmax(0, 1fr))` : 'none'
      }}
    >
      <AnimatePresence>
        {atoms.map((_, i) => (
          <motion.div
            key={i}
            layout
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0 }}
            className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]"
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}