import React from 'react';

const variantMap = {
  default: 'badge',
  success: 'badge badge-success',
  warning: 'badge badge-warning',
  danger: 'badge badge-danger',
  info: 'badge badge-info',
  primary: 'badge badge-primary',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`${variantMap[variant] || 'badge'} ${className}`}>
      {children}
    </span>
  );
}
