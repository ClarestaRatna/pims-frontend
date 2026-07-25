function InputGroup({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  unit,
  step = 0.01,
  disabled,
  className,
  title,
  required = false,
  maxLength,
  isTable = false,
  min,
}) {
  return (
    <div className={isTable ? "position-relative" : "mb-3 position-relative"}>
      {!isTable && (
        <label className="form-label text-secondary-emphasis fw-medium mb-2">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <div
        className={
          unit
            ? `input-group ${required ? "has-validation" : ""}`
            : required
              ? "has-validation"
              : ""
        }
      >
        <input
          type={type}
          step={type === "number" ? step : undefined}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`form-control ${isTable ? "form-control-sm" : ""} ${className || ""}`}
          title={title}
          maxLength={maxLength || ""}
          min={type === "number" ? (min ?? "0") : min || ""}
        />
        {unit && (
          <span className="input-group-text bg-transparent border-0">
            {unit}
          </span>
        )}
        <div className="invalid-feedback">
          {type === "email" ? "Inputan tidak valid!" : "Kolom ini wajib diisi!"}
        </div>
      </div>
    </div>
  );
}

export default InputGroup;
