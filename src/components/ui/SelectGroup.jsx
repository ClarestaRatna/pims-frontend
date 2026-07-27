function SelectGroup({
  label,
  value,
  onChange,
  options = [],
  required = false,
  disabled = false,
  errorMessage = "Kolom ini wajib dipilih!",
  isTable = false, // jika true, maka label tidak ada
}) {
  return (
    <div className={isTable ? "position-relative" : "mb-3 position-relative"}>
      {/* label hanya muncul jika bukan tabel */}
      {!isTable && (
        <label className="form-label text-secondary-emphasis fw-medium">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <select
        className={`form-select text-secondary-emphasis ${isTable ? "form-select-sm" : ""}`}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
      >
        <option value="">Select</option>
        {options.map((opt, index) => (
          <option
            key={index}
            value={typeof opt === "object" ? opt.value : opt}
            disabled={typeof opt === "object" ? opt.disabled : false}
          >
            {typeof opt === "object" ? opt.label : opt}
          </option>
        ))}
      </select>
      <div className="invalid-feedback">{errorMessage}</div>
    </div>
  );
}

export default SelectGroup;
