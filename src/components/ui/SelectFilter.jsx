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

/**
Penjelasan:
const mapOptions = [...new Map(options.map((opt) => [opt.id, opt])).values()];

Anggap:
options = [
  { id: "CV Mitra", name: "CV Mitra" },
  { id: "CV Jaya", name: "CV Jaya" },
  { id: "CV Jaya", name: "CV Jaya" }, // duplikat!
]

1. options.map((opt) => [opt.id, opt])
ubah setiap object jadi [key, value]
[
  ["CV Mitra", { id: "CV Mitra", name: "CV Mitra" }],
  ["CV Jaya", { id: "CV Jaya", name: "CV Jaya" }],
  ["CV Jaya", { id: "CV Jaya", name: "CV Jaya" }], // duplikat
]

2. new Map(...)
map otomatis buang key yang duplikat
Map {
  "CV Mitra" → { id: "CV Mitra", name: "CV Mitra" },
  "CV Jaya" → { id: "CV Jaya", name: "CV Jaya" } // hanya satu!
}

3. .values()
ambil value saja, buang key
[
  { id: "CV Mitra", name: "CV Mitra" },
  { id: "CV Jaya", name: "CV Jaya" },
]
 */