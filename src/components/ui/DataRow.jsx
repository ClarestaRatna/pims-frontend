function DataRow({ columns = [], item, onAction, numericColumns = [] }) {
  // ubah boolean ke string
  const renderCell = (col) => {
    const value = item[col];
    if (typeof value === "boolean") {
      return value ? "Active" : "Inactive";
    }
    return value;
  };
  return (
    <tr className="align-top">
      {columns.map((col, index) => (
        <td
          key={index}
          className={numericColumns.includes(col) ? "text-end" : ""}
        >
          {renderCell(col)}
        </td>
      ))}
      {onAction && <td>{onAction(item)}</td>}
      {/* saat ada item atau baris data,
      ActionButton baru dibuat */}
    </tr>
  );
}
export default DataRow;
