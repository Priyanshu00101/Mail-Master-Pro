import React, { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import useDebounce from '../../hooks/useDebounce';

export default function SearchBar({
  placeholder = 'Search...',
  value,
  onChange,
  onClear,
  showShortcut = false,
  className = '',
}) {
  const [localValue, setLocalValue] = useState(value || '');
  const debouncedValue = useDebounce(localValue, 300);
  const inputRef = useRef(null);

  useEffect(() => {
    if (onChange && debouncedValue !== value) {
      onChange(debouncedValue);
    }
  }, [debouncedValue]);

  useEffect(() => {
    if (value !== undefined) {
      setLocalValue(value);
    }
  }, [value]);

  const handleClear = () => {
    setLocalValue('');
    if (onClear) onClear();
    if (onChange) onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className={`search-bar ${className}`}>
      <Search size={16} className="search-icon" />
      <input
        ref={inputRef}
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
      />
      {localValue ? (
        <button className="search-clear" onClick={handleClear}>
          <X size={14} />
        </button>
      ) : showShortcut ? (
        <span className="search-shortcut">⌘K</span>
      ) : null}
    </div>
  );
}
