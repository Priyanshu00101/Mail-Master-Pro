import React from 'react';

export default function Select({
  label,
  error,
  options = [],
  className = '',
  id,
  placeholder,
  ...props
}) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-') || undefined;

  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={selectId}>
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`select ${error ? 'input-error' : ''} ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
