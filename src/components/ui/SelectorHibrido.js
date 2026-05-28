import React, { useState, useRef, useEffect } from 'react';

export function SelectorHibrido({
  id,
  name,
  label,
  options = [],
  value,
  defaultValue = '',
  placeholder = 'Seleccione una opción',
  required = false,
  className = '',
  onChange
}) {
  // Inicializar estados correctamente en el primer render
  const initialValue = value !== undefined ? value : defaultValue;
  const initialIsOther = initialValue && !options.includes(initialValue) && initialValue !== '';

  const [isOther, setIsOther] = useState(initialIsOther);
  const [selectedValue, setSelectedValue] = useState(initialIsOther ? 'Otro' : (options.includes(initialValue) ? initialValue : ''));
  const [otherValue, setOtherValue] = useState(initialIsOther ? initialValue : '');
  const inputRef = useRef(null);

  // Determinar el valor actual de entrada
  const incomingValue = value !== undefined ? value : defaultValue;
  const prevIncoming = useRef(incomingValue);

  useEffect(() => {
    // Si no hay cambios desde el exterior o es el primer render con valores iguales, no hacemos nada
    if (incomingValue === prevIncoming.current) return;
    prevIncoming.current = incomingValue;

    if (!incomingValue) {
      setIsOther(false);
      setSelectedValue('');
      setOtherValue('');
      return;
    }

    if (options.includes(incomingValue)) {
      setIsOther(false);
      setSelectedValue(incomingValue);
      setOtherValue('');
      return;
    }

    // Si es un valor que no está en las opciones, activamos "Otro"
    setIsOther(true);
    setSelectedValue('Otro');
    setOtherValue(incomingValue);
  }, [incomingValue, options]);

  const handleSelectChange = (e) => {
    const val = e.target.value;
    setSelectedValue(val);
    
    if (val === 'Otro') {
      setIsOther(true);
      setOtherValue('');
      prevIncoming.current = ''; // Prevenir que el useEffect lo cierre
      if (onChange) onChange('');
    } else {
      setIsOther(false);
      setOtherValue('');
      prevIncoming.current = val;
      if (onChange) onChange(val);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setOtherValue(val);
    prevIncoming.current = val; // Prevenir reseteo
    if (onChange) onChange(val);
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
          className={`w-full font-medium select-dark ${className}`}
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
