import { alertError } from "../../../utils/alert";
import SelectGroup from "../../../components/ui/SelectGroup";
import InputGroup from "../../../components/ui/InputGroup";
import useInput from "../../../hooks/useInput";

function SupplierMaterialInfoRecordInfo({
  mode,
  records,
  onAdd,
  productOptions,
}) {
  const isView = mode === "view";

  const [productID, productChangeHandler, setProductID] = useInput("");
  const [
    supplierProductCode,
    supplierProductCodeChangeHandler,
    setSupplierProductCode,
  ] = useInput("");
  const [
    supplierProductName,
    supplierProductNameChangeHandler,
    setSupplierProductName,
  ] = useInput("");

  const getProductName = (productID) => {
    const found = productOptions.find((option) => option.value === productID);
    return found ? found.label : productID;
  };

  const onAddRecordHandler = async () => {
    if (!productID || !supplierProductCode || !supplierProductName) {
      return await alertError(
        "Product, Supplier Product Code, dan Supplier Product Name wajib diisi!",
      );
    }
    const isDuplicate = records.find(
      (record) => record.product_id === productID,
    );
    if (isDuplicate) {
      return await alertError(
        `${getProductName(productID)} sudah ada di daftar!`,
      );
    }
    onAdd({
      product_id: productID,
      supplier_product_code: supplierProductCode,
      supplier_product_name: supplierProductName,
      isNew: true,
    });
    setProductID("");
    setSupplierProductCode("");
    setSupplierProductName("");
  };

  return (
    <>
      {!isView && (
        <button
          type="button"
          className="btn btn-primary text-white fw-medium py-2 px-4"
          data-bs-toggle="modal"
          data-bs-target="#modalMaterialInfoRecord"
        >
          Material Info Record
        </button>
      )}
      <div
        className="modal fade"
        id="modalMaterialInfoRecord"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5>Material Info Record</h5>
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
                    label="Product"
                    value={productID}
                    onChange={productChangeHandler}
                    options={productOptions}
                  />
                </div>
                <div className="col-md-4">
                  <InputGroup
                    label="Supplier Product Code"
                    value={supplierProductCode}
                    onChange={supplierProductCodeChangeHandler}
                  />
                </div>
                <div className="col-md-4">
                  <InputGroup
                    label="Supplier Product Name"
                    value={supplierProductName}
                    onChange={supplierProductNameChangeHandler}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-12 mb-3 text-end">
                  <button
                    type="button"
                    onClick={onAddRecordHandler}
                    className="btn btn-primary"
                  >
                    Add Material Info Record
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

export default SupplierMaterialInfoRecordInfo;
