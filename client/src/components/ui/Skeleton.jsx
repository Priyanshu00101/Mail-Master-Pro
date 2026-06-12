import React from 'react';

export default function Skeleton({ variant = 'text', width, height, count = 1, className = '' }) {
  const getStyle = () => {
    switch (variant) {
      case 'circle':
        return { width: width || 40, height: height || 40, borderRadius: '50%' };
      case 'rectangle':
        return { width: width || '100%', height: height || 120 };
      case 'card':
        return { width: width || '100%', height: height || 200, borderRadius: 'var(--radius-lg)' };
      case 'text':
      default:
        return { width: width || '100%', height: height || 14, marginBottom: 8 };
    }
  };

  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <>
      {items.map((i) => (
        <div
          key={i}
          className={`skeleton skeleton-${variant} ${className}`}
          style={{
            ...getStyle(),
            ...(variant === 'text' && i === items.length - 1 && !width ? { width: '60%' } : {}),
          }}
        />
      ))}
    </>
  );
}
