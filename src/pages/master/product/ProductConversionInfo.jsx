import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import useInput from "../../../hooks/useInput";
import { alertError } from "../../../utils/alert";

function ProductConversionInfo({
  mode,
  baseUnit,
  conversion,
  onAdd,
  unitOptions,
}) {
  const isView = mode === "view";

  const [unitID, unitChangeHandler, setUnitID] = useInput("");
  const [volume, volumeChangeHandler, setVolume] = useInput("");

  const getUnitName = (unitID) => {
    const found = unitOptions.find((opt) => opt.value === unitID);
    return found ? found.label : unitID;
  };

  const onAddConversionHandler = async () => {
    if (!baseUnit) {
      return await alertError("Base Unit wajib diisi di form utama!");
    }
    if (!unitID || !volume) {
      return await alertError("Unit dan Volume wajib diisi!");
    }
    if (unitID.toLowerCase() === baseUnit.toLowerCase()) {
      return await alertError(
        `"${getUnitName(unitID)}" adalah unit terkecil. Tidak perlu ditambahkan lagi!`,
      );
    }
    const isUnitDuplicate = conversion.find(
      (conv) => conv.unit_id.toLowerCase() === unitID.toLowerCase(),
    );
    if (isUnitDuplicate) {
      return await alertError(
        `"${getUnitName(isUnitDuplicate.unit_id)}" sudah ada!`,
      );
    }

    onAdd({
      unit_id: unitID,
      volume: parseInt(volume),
      base_unit: baseUnit,
      isNew: true,
    });
    setUnitID("");
    setVolume("");
  };

  return (
    <>
      {!isView && (
        <>
          <button
            type="button"
            className="btn btn-primary text-white fw-medium py-2 px-4"
            data-bs-toggle="modal"
            data-bs-target="#modalConversion"
            disabled={!baseUnit}
          >
            Unit Conversion
          </button>
          {!baseUnit && (
            <div className="text-danger" style={{ fontSize: "0.75rem" }}>
              Pilih Base Unit terlebih dahulu.
            </div>
          )}
        </>
      )}

      {/* Modal hanya berisi form untuk menambah konversi baru */}
      <div className="modal fade" id="modalConversion" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5>Unit Conversion Information</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              <div className="row d-flex mb-2 align-items-end">
                <div className="col-md-4">
                  <SelectGroup
                    label="Unit"
                    value={unitID}
                    onChange={unitChangeHandler}
                    options={unitOptions}
                  />
                </div>
                <div className="col-md-4">
                  <InputGroup
                    label="Volume"
                    type="number"
                    step={1}
                    placeholder="0"
                    value={volume}
                    onChange={volumeChangeHandler}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <button
                    onClick={onAddConversionHandler}
                    type="button"
                    className="btn btn-primary"
                  >
                    Add to Conversion Unit
                  </button>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-danger"
                data-bs-dismiss="modal"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductConversionInfo;
