function TransactionDataRow({ columns = [], item, index, onCheckbox, actionCell }) {
  return (
    <tr className="text-center align-middle">
      {columns.map((col, colIndex) => (
        <td key={colIndex}>
          {actionCell ? actionCell(col, item, index) : item[col] || "-"}
        </td>
      ))}
      {onCheckbox && <td>{onCheckbox(item)}</td>}
    </tr>
  );
}

export default TransactionDataRow;
