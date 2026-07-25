function TextareaGroup({
  label,
  placeholder,
  value,
  onChange,
  disabled,
  className,
  style,
  required,
}) {
  return (
    <div className={`position-relative mb-3 ${className}`}>
      <label className="form-label text-secondary-emphasis fw-medium mb-2">
        {label}
      </label>
      <textarea
        className="form-control flex-grow-1"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ minHeight: "100px", ...style }}
        disabled={disabled}
        required={required}
      ></textarea>
    </div>
  );
}

export default TextareaGroup;
