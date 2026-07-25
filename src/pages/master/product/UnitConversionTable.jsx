import { FaCheck, FaPen, FaTrash } from "react-icons/fa";
import SelectGroup from "../../../components/ui/SelectGroup";
import InputGroup from "../../../components/ui/InputGroup";

function UnitConversionTable({
  mode,
  baseUnit,
  conversion = [],
  editIndex,
  onChange,
  unitOptions = [],
  onSaveEdit,
  onEdit,
  isSaving,
  onDelete,
}) {
  const isAdd = mode === "add";
  const isView = mode === "view";
  const unitName = (unitId) => {
    const findUnitId = unitOptions.find((opt) => opt.value === unitId);
    return findUnitId ? findUnitId.label : unitId;
  };
  return (
    <div className="table-responsive">
      <table className="table table-hover table-light table-bordered mb-0">
        <thead>
          <tr>
            <th className="text-secondary">Unit</th>
            <th className="text-secondary">Volume</th>
            <th className="text-secondary">Base Unit</th>
            {!isView && <th className="text-secondary">Action</th>}
          </tr>
        </thead>
        <tbody>
          {baseUnit && (
            <tr className="fw-semibold">
              <td>{unitName(baseUnit)}</td>
              <td>1</td>
              <td>{unitName(baseUnit)}</td>
              {!isView && <td></td>}
            </tr>
          )}
          {conversion.map((conv, index) => {
            const isEditing = conv.isNew || editIndex === index;
            return (
              <tr key={index}>
                {/* jika edit, baris tabel menjadi elemen input dan dropdown select */}
                <td>
                  {isView || !isEditing ? (
                    unitName(conv.unit_id)
                  ) : (
                    <SelectGroup
                      value={conv.unit_id}
                      onChange={(event) =>
                        onChange(index, "unit_id", event.target.value)
                      }
                      options={unitOptions}
                      required={true}
                      isTable={true}
                    />
                  )}
                </td>
                <td>
                  {isView || !isEditing ? (
                    conv.volume
                  ) : (
                    <InputGroup
                      type="number"
                      step={1}
                      value={conv.volume}
                      onChange={
                        (event) =>
                          onChange(
                            index,
                            "volume",
                            parseInt(event.target.value) || "",
                          ) // agar saat user kosongkan inputan volume pas edit, tidak jadi NaN (parseInt(""))
                      }
                      required={true}
                      isTable={true}
                    />
                  )}
                </td>
                <td>{unitName(baseUnit)}</td>
                {!isView && (
                  <td>
                    {isAdd ? (
                      <button
                        type="button"
                        onClick={() => onDelete(index)}
                        className="btn btn-outline-danger btn-sm"
                      >
                        <FaTrash />
                      </button>
                    ) : conv.isNew ? null : conv.is_used ? (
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
      {conversion.length === 0 && (
        <p className="mt-2 px-2 mb-0 small opacity-75">
          Konversi unit belum tersedia
        </p>
      )}
    </div>
  );
}

export default UnitConversionTable;
