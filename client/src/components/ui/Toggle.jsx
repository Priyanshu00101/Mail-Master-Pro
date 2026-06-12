import React from 'react';
import { motion } from 'framer-motion';

export default function Toggle({ checked = false, onChange, disabled = false, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <motion.button
        type="button"
        className={`toggle-switch ${checked ? 'active' : ''}`}
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
        whileTap={!disabled ? { scale: 0.95 } : {}}
      >
        <motion.div
          className="toggle-thumb"
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </motion.button>
      {label && (
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {label}
        </span>
      )}
    </div>
  );
}
