import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import {
  getInfoRecords,
  getProducts,
  getSupplierById,
  postInfoRecord,
  postSupplier,
  putMIFById,
  putSupplierById,
  updateSupplierStatus,
} from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";
import FormContainer from "../../../components/ui/FormContainer";
import FormFooter from "../../../components/ui/FormFooter";
import InputGroup from "../../../components/ui/InputGroup";
import useResetForm from "../../../hooks/useResetForm";
import useUpdateStatus from "../../../hooks/useUpdateStatus";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import useFetchOptions from "../../../hooks/useFetchOptions";
import MaterialInfoRecordTable from "./MaterialInfoRecordTable";
import SupplierMaterialInfoRecord from "./SupplierMaterialInfoRecord";

function SupplierForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  const [supplierID, , setSupplierID] = useInput("");
  const [name, nameChangeHandler, setName] = useInput("");
  const [addressCompany, addressCompanyChangeHandler, setAddressCompany] =
    useInput("");
  const [phoneCompany, phoneCompanyChangeHandler, setPhoneCompany] = useInput(
    "",
    true,
  );
  const [email, emailChangeHandler, setEmail] = useInput("");
  const [contactPerson, contactChangeHandler, setContactPerson] = useInput("");
  const [phonePIC, phonePICChangeHandler, setPhonePIC] = useInput("", true);
  const [beneficiaryBank, beneficiaryBankChangeHandler, setBeneficiaryBank] =
    useInput("");
  const [accountNo, accountChangeHandler, setAccountNo] = useInput("", true);
  const [beneficiaryName, beneficiaryNameChangeHandler, setBeneficiaryName] =
    useInput("");
  const [addressBank, addressBankChangeHandler, setAddressBank] = useInput("");
  const [country, countryChangeHandler, setCountry] = useInput("");
  const [purchaseMOQ, purchaseMOQChangeHandler, setPurchaseMOQ] = useInput(
    "",
    false,
    true,
  );
  const [leadTimeDays, leadTimeChangeHandler, setLeadTimeDays] = useInput(
    "",
    true,
    false,
  );
  const [supplierData, setSupplierData] = React.useState({ status: "Active" }); // menyimpan data lengkap pemasok, termasuk status. Ini berupa object. Ini adalah state utk status sebenarnya.
  const [loading, setLoading] = React.useState(false);
  const resetForm = useResetForm();

  // Material info record
  const [records, setRecords] = React.useState([]);
  const [editRecordIndex, setEditRecordIndex] = React.useState(null);
  const [savingRecord, setSavingRecord] = React.useState(false);

  const productParams = React.useMemo(() => ({ active_only: true }), []);
  const productOptions = useFetchOptions(
    getProducts,
    "product_id",
    "full_description",
    true,
    refreshAccessToken,
    "products",
    productParams,
  );

  const addRecordHandler = (newRecord) => {
    setRecords((prevRecords) => [...prevRecords, newRecord]);
  };
  const changeRecordHandler = (index, field, value) => {
    const updatedRecords = [...records];
    updatedRecords[index][field] = value;
    setRecords(updatedRecords);
  };
  const handleEditRecord = (index) => setEditRecordIndex(index);
  const handleSaveEditRecord = async (index) => {
    const record = records[index];
    if (!record.supplier_product_code || !record.supplier_product_name) {
      return alertError("Supplier Product wajib diisi!");
    }
    if (!record.isNew) {
      const username = user?.username || user?.name || "";
      try {
        setSavingRecord(true);
        await putMIFById(
          record.info_record_id,
          {
            supplier_product_code: record.supplier_product_code,
            supplier_product_name: record.supplier_product_name,
            changed_by: username,
          },
          refreshAccessToken,
        );
      } catch (error) {
        setSavingRecord(false);
        return alertError("Gagal menyimpan perubahan" + error.message);
      }
      setSavingRecord(false);
    }
    setEditRecordIndex(null);
  };

  React.useEffect(() => {
    if ((isEdit || isView) && id) {
      const fetchSupplierDetail = async () => {
        try {
          setLoading(true);
          const [supplierResponse, recordResponse] = await Promise.all([
            getSupplierById(id, refreshAccessToken),
            getInfoRecords({ supplier_id: id }, refreshAccessToken),
          ]);
          const supplier = supplierResponse.data.supplier;
          const currentStatus =
            supplier.status === true || supplier.status === "Active"
              ? "Active"
              : "Inactive";
          setSupplierID(supplier.supplier_id);
          setName(supplier.supplier_name);
          setAddressCompany(supplier.address);
          setPhoneCompany(supplier.company_number);
          setEmail(supplier.email);
          setContactPerson(supplier.contact_person);
          setPhonePIC(supplier.phone);
          setBeneficiaryBank(supplier.beneficiary_bank);
          setAccountNo(supplier.account_number);
          setBeneficiaryName(supplier.beneficiary_name);
          setAddressBank(supplier.bank_address);
          setCountry(supplier.country);
          setPurchaseMOQ(supplier.purchase_moq);
          setLeadTimeDays(supplier.lead_time_days);
          setSupplierData({ ...supplier, status: currentStatus });

          // material info record
          const infoRecords = recordResponse.data.info_records;
          const formattedRecords = infoRecords.map((record) => ({
            info_record_id: record.info_record_id,
            product_id: record.product_id,
            supplier_product_code: record.supplier_product_code,
            supplier_product_name: record.supplier_product_name,
            isNew: false,
            is_used: record.is_used,
          }));
          setRecords(formattedRecords);
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchSupplierDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isView, isEdit]);

  const statusChangeHandler = useUpdateStatus(
    updateSupplierStatus,
    setSupplierData,
    "supplier_id",
    refreshAccessToken,
    () => navigate("/master/supplier"),
  );

  const deleteRecordHandler = (indexToDelete) =>
    setRecords((prevRecords) =>
      prevRecords.filter((_, index) => index !== indexToDelete),
    );

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      return;
    }
    try {
      const username = user?.username || user?.name || "";
      if (isAdd) {
        const postPayload = {
          supplier_name: name,
          contact_person: contactPerson || null,
          phone: phonePIC || null,
          company_number: phoneCompany || null,
          email: email || null,
          address: addressCompany || null,
          beneficiary_bank: beneficiaryBank || null,
          account_number: accountNo || null,
          beneficiary_name: beneficiaryName || null,
          bank_address: addressBank || null,
          country: country || null,
          purchase_moq: purchaseMOQ ? parseFloat(purchaseMOQ) : null,
          lead_time_days: leadTimeDays ? parseInt(leadTimeDays) : null,
          status: true,
          created_by: username,
        };
        const result = await postSupplier(postPayload, refreshAccessToken);
        setSupplierID(result.data.supplier_id);
        // tambah mif setelah supplier berhasil disimpan
        for (const record of records) {
          await postInfoRecord(
            {
              supplier_id: result.data.supplier_id,
              product_id: record.product_id,
              supplier_product_code: record.supplier_product_code,
              supplier_product_name: record.supplier_product_name,
              status: true,
              created_by: username,
            },
            refreshAccessToken,
          );
        }
      } else {
        const putPayload = {
          supplier_name: name,
          contact_person: contactPerson || null,
          phone: phonePIC || null,
          company_number: phoneCompany || null,
          email: email || null,
          address: addressCompany || null,
          beneficiary_bank: beneficiaryBank || null,
          account_number: accountNo || null,
          beneficiary_name: beneficiaryName || null,
          bank_address: addressBank || null,
          country: country || null,
          purchase_moq: purchaseMOQ ? parseFloat(purchaseMOQ) : null,
          lead_time_days: leadTimeDays ? parseInt(leadTimeDays) : null,
          changed_by: username,
        };
        await putSupplierById(id, putPayload, refreshAccessToken);
        // perbaiki mif setelah berhasil disimpan
        const editRecords = records.filter((record) => record.isNew);
        for (const record of editRecords) {
          // tambahkan baris yang benar-benar baru
          await postInfoRecord(
            {
              supplier_id: id,
              product_id: record.product_id,
              supplier_product_code: record.supplier_product_code,
              supplier_product_name: record.supplier_product_name,
              status: true,
              created_by: username,
            },
            refreshAccessToken,
          );
        }
      }
      await alertSuccess("Data berhasil disimpan");
      if (actionType === "SAVE_DATA") {
        return navigate("/master/supplier");
      } else {
        if (isEdit) {
          return navigate("/master/supplier/add");
        }
        resetForm(
          [
            setName,
            setAddressCompany,
            setPhoneCompany,
            setEmail,
            setContactPerson,
            setPhonePIC,
            setBeneficiaryBank,
            setAccountNo,
            setBeneficiaryName,
            setAddressBank,
            setCountry,
            setPurchaseMOQ,
            setLeadTimeDays,
          ],
          form,
        );
        setSupplierID("");
        setRecords([]);
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };
  if (loading && !isAdd) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <div className="container-fluid p-0">
      <FormHeader
        title={
          isAdd
            ? "Add New Supplier Data"
            : isEdit
              ? "Edit Supplier Data"
              : "View Supplier Data"
        }
        onEdit={isView ? () => navigate(`/master/supplier/edit/${id}`) : null}
      />
      <form className="p-0 needs-validation" noValidate>
        <div className="row g-4">
          <div className="col-md-6">
            <FormContainer title="General Information">
              <InputGroup
                label="No."
                value={supplierID}
                disabled={true}
                placeholder={isAdd ? "Auto generated" : ""}
              />
              <InputGroup
                label="Name"
                value={name}
                onChange={nameChangeHandler}
                required={isAdd || isEdit}
                disabled={isView}
              />
              <InputGroup
                label="Address (company)"
                value={addressCompany}
                onChange={addressCompanyChangeHandler}
                disabled={isView}
              />
              <InputGroup
                type="text"
                label="Phone (company)"
                value={phoneCompany}
                onChange={phoneCompanyChangeHandler}
                title={isAdd || isEdit ? "Hanya berisi 13 digit angka" : ""}
                maxLength={13}
                disabled={isView}
              />
              <InputGroup
                label="Email"
                type="email"
                value={email}
                onChange={emailChangeHandler}
                disabled={isView}
              />
              <div className="mt-4">
                <div
                  className="bg-secondary-subtle border-0 p-2 mb-3"
                  style={{ marginInline: "-1rem" }}
                >
                  <h6 className="mb-0 fw-semibold text-secondary">
                    Contact Person Information
                  </h6>
                </div>
                <div className="row">
                  <div className="col-lg-6">
                    <InputGroup
                      label="Contact Person"
                      value={contactPerson}
                      onChange={contactChangeHandler}
                      disabled={isView}
                    />
                  </div>
                  <div className="col-lg-6">
                    <InputGroup
                      label="Phone (PIC)"
                      value={phonePIC}
                      onChange={phonePICChangeHandler}
                      title={
                        isAdd || isEdit ? "Hanya berisi 13 digit angka" : ""
                      }
                      maxLength={13}
                      disabled={isView}
                    />
                  </div>
                </div>
              </div>
            </FormContainer>
          </div>
          <div className="col-md-6">
            <FormContainer title="General Information">
              <div className="col-md-6">
                <InputGroup
                  label="Beneficiary Bank"
                  value={beneficiaryBank}
                  onChange={beneficiaryBankChangeHandler}
                  disabled={isView}
                />
              </div>
              <div className="col-md-6">
                <InputGroup
                  label="Account No."
                  value={accountNo}
                  onChange={accountChangeHandler}
                  disabled={isView}
                />
              </div>
              <InputGroup
                label="Beneficiary Name"
                value={beneficiaryName}
                onChange={beneficiaryNameChangeHandler}
                disabled={isView}
              />
              <InputGroup
                label="Address (bank)"
                value={addressBank}
                onChange={addressBankChangeHandler}
                disabled={isView}
              />
              <InputGroup
                label="Country"
                value={country}
                onChange={countryChangeHandler}
                disabled={isView}
              />
              <div className="mt-4">
                <div
                  className="bg-secondary-subtle border-0 p-2 mb-3"
                  style={{ marginInline: "-1rem" }}
                >
                  <h6 className="mb-0 fw-semibold text-secondary">
                    Other Information
                  </h6>
                </div>
                <div className="row">
                  <div className="col-md-7">
                    <InputGroup
                      type="number"
                      label="Purchase Minimal Order Quantity"
                      value={purchaseMOQ}
                      onChange={purchaseMOQChangeHandler}
                      placeholder="0.00"
                      unit="kg"
                      disabled={isView}
                    />
                  </div>
                  <div className="col-md-7">
                    <InputGroup
                      label="Lead Time Days"
                      value={leadTimeDays}
                      onChange={leadTimeChangeHandler}
                      disabled={true}
                      placeholder="0"
                      unit="days"
                    />
                  </div>
                </div>
              </div>
              <div className="col-12 mt-2">
                <SupplierMaterialInfoRecord
                  mode={mode}
                  records={records}
                  onAdd={addRecordHandler}
                  productOptions={productOptions}
                />
              </div>
            </FormContainer>
          </div>
        </div>
        {/* Tabel Material Info Record */}
        <div className="row mt-3">
          <div className="col-12">
            <MaterialInfoRecordTable
              mode={mode}
              records={records}
              editIndex={editRecordIndex}
              onChange={changeRecordHandler}
              productOptions={productOptions}
              onSaveEdit={handleSaveEditRecord}
              onEdit={handleEditRecord}
              isSaving={savingRecord}
              onDelete={deleteRecordHandler}
            />
          </div>
        </div>
        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          showStatus={isEdit}
          status={supplierData ? supplierData.status : "Active"}
          onStatus={() =>
            statusChangeHandler({ ...supplierData, supplier_id: supplierID })
          }
          onCancel={() => navigate("/master/supplier")}
        />
      </form>
    </div>
  );
}

export default SupplierForm;
