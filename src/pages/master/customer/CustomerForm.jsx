import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import {
  getCustomerById,
  postCustomer,
  putCustomerById,
  updateCustomerStatus,
} from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";
import FormContainer from "../../../components/ui/FormContainer";
import InputGroup from "../../../components/ui/InputGroup";
import FormFooter from "../../../components/ui/FormFooter";
import useResetForm from "../../../hooks/useResetForm";
import AuthContext from "../../../contexts/AuthContext";
import { alertError, alertSuccess } from "../../../utils/alert";
import useUpdateStatus from "../../../hooks/useUpdateStatus";

function CustomerForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  const [custID, , setCustID] = useInput("");
  const [name, nameChangeHandler, setName] = useInput("");
  const [phone, phoneChangeHandler, setPhone] = useInput("", true);
  const [email, emailChangeHandler, setEmail] = useInput("");
  const [address, addressChangeHandler, setAddress] = useInput("");
  const [customerData, setCustomerData] = React.useState({ status: "Active" }); // customerData: menyimpan data lengkap customer, termasuk status. Ini berupa object. Ini adalah state utk status sebenarnya.
  const [loading, setLoading] = React.useState(false);
  const resetForm = useResetForm();

  React.useEffect(() => {
    if ((isEdit || isView) && id) {
      const fetchCustomerDetail = async () => {
        try {
          setLoading(true);
          const result = await getCustomerById(id, refreshAccessToken);
          const currentStatus =
            result.data.customer.status === true ||
            result.data.customer.status === "Active"
              ? "Active"
              : "Inactive";
          // set data ke masing-masing useInput
          setCustID(result.data.customer.cust_id);
          setName(result.data.customer.cust_name);
          setAddress(result.data.customer.address || "");
          setPhone(result.data.customer.phone || "");
          setEmail(result.data.customer.email || "");
          setCustomerData({ ...result.data.customer, status: currentStatus });
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchCustomerDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView]);

  const statusChangeHandler = useUpdateStatus(
    updateCustomerStatus,
    setCustomerData,
    "cust_id",
    refreshAccessToken,
    () => navigate("/master/customer"),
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
          cust_name: name.trim(),
          phone: phone || null,
          email: email || null,
          address: address ? address.trim() : null,
          status: true,
          created_by: username,
        };
        const result = await postCustomer(postPayload, refreshAccessToken);
        setCustID(result.data.cust_id);
      } else {
        const putPayload = {
          cust_name: name.trim(),
          phone: phone || null,
          email: email || null,
          address: address ? address.trim() : null,
          changed_by: username,
        };
        await putCustomerById(id, putPayload, refreshAccessToken);
      }
      await alertSuccess("Data berhasil disimpan");
      if (actionType === "SAVE_DATA") {
        return navigate("/master/customer");
      } else {
        if (isEdit) {
          return navigate("/master/customer/add");
        }
        resetForm([setName, setAddress, setPhone, setEmail], form);
        setCustID("");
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
            ? "Add New Customer Data"
            : isEdit
              ? "Edit Customer Data"
              : "View Customer Data"
        }
        onEdit={isView ? () => navigate(`/master/customer/edit/${id}`) : null}
      />
      <form className="p-0 needs-validation" noValidate>
        <div className="row">
          <div className="col-12">
            <FormContainer title="General Information">
              <div className="col-sm-6">
                <InputGroup
                  label="No."
                  value={custID}
                  disabled={true}
                  placeholder={isAdd ? "Auto generated" : ""}
                />
              </div>
              <div className="col-sm-6">
                <InputGroup
                  label="Phone"
                  value={phone}
                  onChange={phoneChangeHandler}
                  maxLength={13}
                  title={isAdd || isEdit ? "Hanya berisi 13 digit angka" : ""}
                  disabled={isView}
                />
              </div>
              <div className="col-sm-6">
                <InputGroup
                  label="Name"
                  value={name}
                  onChange={nameChangeHandler}
                  required={isAdd || isEdit}
                  disabled={isView}
                />
              </div>
              <div className="col-sm-6">
                <InputGroup
                  type="email"
                  label="Email"
                  value={email}
                  onChange={emailChangeHandler}
                  disabled={isView}
                />
              </div>
              <div className="col-sm-6">
                <InputGroup
                  label="Address"
                  value={address}
                  onChange={addressChangeHandler}
                  disabled={isView}
                />
              </div>
            </FormContainer>
          </div>
        </div>
        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          showStatus={isEdit}
          status={customerData ? customerData.status : "Active"}
          onStatus={() =>
            statusChangeHandler({ ...customerData, cust_id: custID })
          }
          onCancel={() => navigate("/master/customer")}
        />
      </form>
    </div>
  );
}

export default CustomerForm;
