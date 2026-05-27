import React, { useState, useRef, useEffect } from 'react';

export function SelectorHibrido({
  id,
  name,
  label,
  options = [],
  defaultValue = '',
  placeholder = 'Seleccione una opción',
  required = false,
  className = '',
  onChange
}) {
  const [isOther, setIsOther] = useState(false);
  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const [otherValue, setOtherValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (defaultValue && !options.includes(defaultValue) && defaultValue !== '') {
      setIsOther(true);
      setSelectedValue('Otro');
      setOtherValue(defaultValue);
    }
  }, [defaultValue, options]);

  const handleSelectChange = (e) => {
    const value = e.target.value;
    setSelectedValue(value);
    
    if (value === 'Otro') {
      setIsOther(true);
      if (onChange) onChange('');
    } else {
      setIsOther(false);
      setOtherValue('');
      if (onChange) onChange(value);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setOtherValue(value);
    if (onChange) onChange(value);
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label htmlFor={`${id}-select`} className="font-bold text-gray-700 text-lg">
          {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={`${id}-select`}
          name={isOther ? undefined : name}
          value={selectedValue}
          onChange={handleSelectChange}
          required={required && !isOther}
          className="w-full h-12 px-4 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow appearance-none cursor-pointer font-medium"
          aria-required={required}
          aria-live="polite"
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
          <option value="Otro">Otro (Especificar)</option>
        </select>
        
        {/* Dropdown arrow icon */}
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>

      {isOther && (
        <div className="mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <label htmlFor={`${id}-input`} className="sr-only">
            Especifique otra opción para {label || 'este campo'}
          </label>
          <input
            ref={inputRef}
            id={`${id}-input`}
            name={name}
            type="text"
            value={otherValue}
            onChange={handleInputChange}
            required={required && isOther}
            placeholder="Escriba aquí..."
            autoFocus
            className="w-full h-12 px-4 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow font-medium"
            aria-required={required && isOther}
          />
        </div>
      )}
    </div>
  );
}
