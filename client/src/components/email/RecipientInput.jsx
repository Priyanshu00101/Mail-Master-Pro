import React, { useState, useRef } from 'react';
import { X } from 'lucide-react';
import { validateEmail } from '../../utils/validators';

export default function RecipientInput({ 
  emails = [], 
  onChange, 
  placeholder = 'Add email...',
  inputValue: externalInputValue,
  setInputValue: externalSetInputValue
}) {
  const [localInputValue, setLocalInputValue] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const inputValue = externalInputValue !== undefined ? externalInputValue : localInputValue;
  const setInputValue = externalSetInputValue !== undefined ? externalSetInputValue : setLocalInputValue;

  const addEmail = (email) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;

    const validationError = validateEmail(trimmed);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (emails.includes(trimmed)) {
      setError('Email already added');
      return;
    }

    setError('');
    onChange([...emails, trimmed]);
    setInputValue('');
  };

  const removeEmail = (index) => {
    onChange(emails.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') {
      e.preventDefault();
      addEmail(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && emails.length > 0) {
      removeEmail(emails.length - 1);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text');
    const pastedEmails = pasted.split(/[,;\s]+/).filter(Boolean);
    const valid = [];
    pastedEmails.forEach((em) => {
      const trimmed = em.trim().toLowerCase();
      if (!validateEmail(trimmed) && !emails.includes(trimmed) && !valid.includes(trimmed)) {
        valid.push(trimmed);
      }
    });
    if (valid.length) onChange([...emails, ...valid]);
  };

  return (
    <div style={{ flex: 1 }}>
      <div className="email-chips" onClick={() => inputRef.current?.focus()}>
        {emails.map((email, i) => (
          <span key={i} className="email-chip">
            {email}
            <button onClick={(e) => { e.stopPropagation(); removeEmail(i); }}>
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => { setInputValue(e.target.value); setError(''); }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => { if (inputValue) addEmail(inputValue); }}
          placeholder={emails.length === 0 ? placeholder : ''}
          style={{
            border: 'none',
            background: 'transparent',
            outline: 'none',
            flex: 1,
            minWidth: 120,
            padding: '4px 0',
            fontSize: '0.875rem',
            color: 'var(--text-primary)',
          }}
        />
      </div>
      {error && <p className="form-error" style={{ marginTop: 4 }}>{error}</p>}
    </div>
  );
}
