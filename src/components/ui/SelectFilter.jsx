function SelectFilter({ value, onChange, placeholder, label, options }) {
  const mapOptions = [...new Map(options.map((opt) => [opt.id, opt])).values()];
  return (
    <select
      className="form-select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{placeholder || `Select ${label}`}</option>
      {mapOptions.map((opt) => (
        <option key={opt.id} value={opt.id}>
          {opt.name}
        </option>
      ))}
    </select>
  );
}

export default SelectFilter;