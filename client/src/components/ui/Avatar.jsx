import React from 'react';

export default function Avatar({
  src,
  name = '',
  size = 'md',
  status,
  className = '',
  onClick,
}) {
  const getInitials = (n) => {
    if (!n) return '?';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0][0]?.toUpperCase() || '?';
  };

  return (
    <div
      className={`avatar avatar-${size} ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {src ? (
        <img src={src} alt={name || 'Avatar'} />
      ) : (
        <span>{getInitials(name)}</span>
      )}
      {status && <span className={`avatar-status ${status}`} />}
    </div>
  );
}
