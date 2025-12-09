import React from 'react';
import './Input.css';

const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const inputId = name || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  const inputElement = (
    <input
      id={inputId}
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`input-field ${error ? 'input-error' : ''} ${className}`}
      required={required}
      {...props}
    />
  );

  if (!label && !error) {
    return inputElement;
  }

  return (
    <div className={`input-group ${className}`}>
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      {inputElement}
      {error && <span className="input-error-message">{error}</span>}
    </div>
  );
};

export default Input;

