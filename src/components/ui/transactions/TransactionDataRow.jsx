function TransactionDataRow({ columns = [], item, onCheckbox, actionCell }) {
  return (
    <tr className="text-center align-middle">
      {columns.map((col, index) => (
        <td key={index}>
          {actionCell ? actionCell(col, item) : item[col] || "-"}
        </td>
      ))}
      {onCheckbox && <td>{onCheckbox(item)}</td>}
    </tr>
  );
}

export default TransactionDataRow;
