import { FaCheck, FaPen, FaTrash } from "react-icons/fa";
import InputGroup from "../../../components/ui/InputGroup";

function MaterialInfoRecordTable({
  mode,
  records = [],
  editIndex,
  onChange,
  productOptions = [],
  onSaveEdit,
  onEdit,
  isSaving,
  onDelete,
}) {
  const isAdd = mode === "add";
  const isView = mode === "view";
  const productName = (productId) => {
    const found = productOptions.find((option) => option.value === productId);
    return found ? found.label : productId;
  };

  return (
    <div className="table-responsive">
      <table className="table table-hover table-light table-bordered mb-0">
        <thead>
          <tr>
            <th className="text-secondary">Product</th>
            <th className="text-secondary">Supplier Product Code</th>
            <th className="text-secondary">Supplier Product Name</th>
            {!isView && <th className="text-secondary">Action</th>}
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => {
            const isEditing = record.isNew || editIndex === index;
            return (
              <tr key={index}>
                <td>{productName(record.product_id)}</td>
                <td>
                  {isView || !isEditing ? (
                    record.supplier_product_code
                  ) : (
                    <InputGroup
                      value={record.supplier_product_code}
                      onChange={(event) =>
                        onChange(
                          index,
                          "supplier_product_code",
                          event.target.value,
                        )
                      }
                      required={true}
                      isTable={true}
                    />
                  )}
                </td>
                <td>
                  {isView || !isEditing ? (
                    record.supplier_product_name
                  ) : (
                    <InputGroup
                      value={record.supplier_product_name}
                      onChange={(event) =>
                        onChange(
                          index,
                          "supplier_product_name",
                          event.target.value,
                        )
                      }
                      required={true}
                      isTable={true}
                    />
                  )}
                </td>
                {!isView && (
                  <td>
                    {isAdd ? (
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => onDelete(index)}
                      >
                        <FaTrash />
                      </button>
                    ) : record.isNew ? null : record.is_used ? (
                      <span className="small text-secondary">In use</span>
                    ) : isEditing ? (
                      <button
                        type="button"
                        onClick={() => onSaveEdit(index)}
                        className="btn btn-outline-success btn-sm"
                        disabled={isSaving}
                      >
                        <FaCheck />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEdit(index)}
                        className="btn btn-outline-primary btn-sm"
                      >
                        <FaPen />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {records.length === 0 && (
        <p className="mt-2 px-2 mb-0 small opacity-75">
          Material Info Record belum tersedia
        </p>
      )}
    </div>
  );
}

export default MaterialInfoRecordTable;
