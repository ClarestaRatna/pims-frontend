function DateFilter({ value, onChange, className = "" }) {
  return (
    <input
      type="date"
      className={`filter-date ${className}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export default DateFilter;
