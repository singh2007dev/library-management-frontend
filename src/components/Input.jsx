import { useId } from "react";

function Input({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
  min,
  className = "",
  ...inputProps
}) {
  const generatedId = useId();
  const inputId = name ? `field-${name}` : generatedId;

  return (
    <div className="input-field">
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        className={`input-control ${className}`}
        {...inputProps}
      />
    </div>
  );
}

export default Input;
