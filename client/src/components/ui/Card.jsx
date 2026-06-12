import React from 'react';
import { motion } from 'framer-motion';

export default function Card({
  children,
  className = '',
  onClick,
  hover = false,
  padding = true,
  header,
  animate = true,
  ...props
}) {
  const Component = animate ? motion.div : 'div';
  const animateProps = animate ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 },
  } : {};

  return (
    <Component
      className={`glass-card ${hover ? 'glass-card-clickable' : ''} ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', padding: padding ? '24px' : '0' }}
      {...animateProps}
      {...props}
    >
      {header && (
        <div style={{
          padding: padding ? '0 0 16px 0' : '16px 24px',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: padding ? '16px' : '0',
          fontWeight: 600,
          fontSize: '1rem',
        }}>
          {header}
        </div>
      )}
      {children}
    </Component>
  );
}
