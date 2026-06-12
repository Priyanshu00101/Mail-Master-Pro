import React, { forwardRef } from 'react';

const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  type = 'text',
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-') || undefined;

  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      {Icon ? (
        <div className="input-group">
          {React.isValidElement(Icon) ? React.cloneElement(Icon, { className: `input-icon ${Icon.props.className || ''}` }) : <Icon size={16} className="input-icon" />}
          <input
            ref={ref}
            id={inputId}
            type={type}
            className={`input ${error ? 'input-error' : ''} ${className}`}
            {...props}
          />
        </div>
      ) : (
        <input
          ref={ref}
          id={inputId}
          type={type}
          className={`input ${error ? 'input-error' : ''} ${className}`}
          {...props}
        />
      )}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
