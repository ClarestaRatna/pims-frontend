import React from "react";
import SelectGroup from "../../../components/ui/SelectGroup";
import TransactionDataTable from "../../../components/ui/transactions/TransaksiDataTable";

const headersSO = [
  "Category",
  "No.",
  "Product",
  "Qty",
  "Base Unit Qty",
  "Unit",
  "Action",
];
const headersDO = [
  "Category",
  "No.",
  "Product",
  "Qty",
  "Total",
  "Unit",
  "SO No.",
  "Action",
];
const columnsSO = [
  "category_name",
  "product_id",
  "product_name",
  "qty",
  "base_unit_qty",
  "unit_name",
];
const columnsDO = [
  "category_name",
  "product_id",
  "full_description",
  "qty",
  "total",
  "unit_name",
  "so_id",
];

function InvoiceReferenceInfo({
  modalId,
  SOID,
  SOChangeHandler,
  SOOptions,
  SOItems,
  DOID,
  DOChangerHandler,
  DOOptions,
  DOItems,
  checkedItems,
  onToggleCheck,
  onApply,
}) {
  const [refType, setRefType] = React.useState("SO");
  const activeId = refType === "SO" ? SOID : DOID;
  const activeLabel = refType === "SO" ? "Sales Order" : "Delivery Order";
  const activeItems = refType === "SO" ? SOItems || [] : DOItems || [];
  const activeHeaders = refType === "SO" ? headersSO : headersDO;
  const activeColumns = refType === "SO" ? columnsSO : columnsDO;

  // periksa item tercentang pada refType aktif
  const hasChecked = Object.keys(checkedItems).some(
    (key) => key.startsWith(refType) && checkedItems[key] === true,
  );

  // reset centang saat rdo berganti
  const refTypeChangeHandler = (type) => {
    setRefType(type);
    onToggleCheck("__RESET__");
  };

  const checklistHandler = (item) => (
    <input
      type="checkbox"
      className="form-check-input"
      checked={Boolean(checkedItems[`${refType}-${item.product_id}`])}
      onChange={() => onToggleCheck(refType, item.product_id)}
    />
  );

  return (
    <div className="modal fade" id={modalId} aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="fw-bold text-secondary">
              Sales Order / Delivery Order Reference
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
            />
          </div>
          <div className="modal-body">
            <div className="mb-3 d-flex gap-4">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  id="refTypeSO"
                  checked={refType === "SO"}
                  onChange={() => refTypeChangeHandler("SO")}
                />
                <label className="form-check-label" htmlFor="refTypeSO">
                  Sales Order
                </label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  id="refTypeDO"
                  checked={refType === "DO"}
                  onChange={() => refTypeChangeHandler("DO")}
                />
                <label className="form-check-label" htmlFor="refTypeDO">
                  Delivery Order
                </label>
              </div>
            </div>
            {/* Dropdown */}
            <div className="row mb-4">
              <div className="col-md-6">
                {refType === "SO" ? (
                  <SelectGroup
                    label="Sales Order ID"
                    value={SOID}
                    onChange={SOChangeHandler}
                    options={SOOptions}
                  />
                ) : (
                  <SelectGroup
                    label="Delivery Order ID"
                    value={DOID}
                    onChange={DOChangerHandler}
                    options={DOOptions}
                  />
                )}
              </div>
            </div>
            <div className="fw-bold text-secondary mb-3">
              <h6>{activeLabel} List</h6>
            </div>
            <TransactionDataTable
              columns={activeColumns}
              headers={activeHeaders}
              dataItems={activeItems}
              onCheckbox={checklistHandler}
              value={activeId}
              label={activeLabel}
            />
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onApply(refType)}
              disabled={activeItems.length === 0 || !hasChecked}
              data-bs-dismiss="modal"
            >
              Apply Selected {activeLabel}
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
export default InvoiceReferenceInfo;
