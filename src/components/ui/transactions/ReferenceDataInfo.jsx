import SelectGroup from "../SelectGroup";
import TransactionDataTable from "./TransaksiDataTable";
/**
 * dataItems: semua daftar item barang di dalam data terpilih (dari API)
 * checkedItems: state object yang menyimpan item-item yang terpilih (diceklist)
 * onToggleCheck: handler untuk un/ceklist checkbox item
 * 
 * Asumsi:
 * dataItems: daftar menu restoran, kita tidak bisa ubah teks di menu, hanya menampilkan daftar lengkap menu. Maka dataItems berbentuk array yg simpan seluruh barang di suatu transaksi.
 * checkedItems: tanda centang di lembar menu. Saat pilih menu, kita centang di samping menu tsb. Maka checkedItems dibuat bentuk Object yang simpan key-value, dengan keynya adalah id. Dengan simpan ke object, komputer tidak perlu lakukan looping atau menyisir data dari atas ke bawah seperti dataItems
    checkedItems = {
    DPC-213": { product_id: "DPC-213", qty: 10, unit_id: "Rim" }
    }

 */

function ReferenceDataInfo({
  modalId,
  title,
  value,
  onChange,
  dropdownOptions,
  onApply,
  dataItems = [],
  checkedItems = {},
  onToggleCheck,
  columns,
  tableHeaders = [],
}) {
  const getItemKey = (item) =>
    item.po_detail_id ||
    item.pr_detail_id ||
    item.gr_detail_id ||
    item.product_id;
  const checklistHandler = (item) => {
    const key = getItemKey(item);
    return (
      <input
        type="checkbox"
        className="form-check-input"
        checked={Boolean(checkedItems[key])}
        onChange={() => onToggleCheck(key)}
      />
    );
  };
  return (
    <div className="modal fade" id={modalId} aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="fw-bold text-secondary">{title} Reference</h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            <div className="row mb-4">
              <div className="col-md-6">
                <SelectGroup
                  label={`${title} No.`}
                  value={value}
                  onChange={onChange}
                  options={dropdownOptions}
                />
              </div>
            </div>
            <div className="fw-bold text-secondary mb-3">
              <h6>{title} List</h6>
            </div>
            <TransactionDataTable
              columns={columns}
              onCheckbox={checklistHandler}
              headers={tableHeaders}
              dataItems={dataItems}
              value={value}
              label={title}
            />
          </div>
          <div className="modal-footer justify-content-between">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onApply}
              // mati saat tidak ada item atau tidak ada nilai true di objek centang
              disabled={
                dataItems.length === 0 ||
                !Object.values(checkedItems).some(Boolean)
              }
              data-bs-dismiss="modal"
            >
              Apply Selected {title}
            </button>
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
  );
}
export default ReferenceDataInfo;
