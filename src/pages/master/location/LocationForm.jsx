import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import {
  getLocationById,
  postLocation,
  putLocationById,
  updateLocationStatus,
} from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";
import FormContainer from "../../../components/ui/FormContainer";
import InputGroup from "../../../components/ui/InputGroup";
import FormFooter from "../../../components/ui/FormFooter";
import useResetForm from "../../../hooks/useResetForm";
import useUpdateStatus from "../../../hooks/useUpdateStatus";
import AuthContext from "../../../contexts/AuthContext";
import { alertError, alertSuccess } from "../../../utils/alert";

function LocationForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  const [locationID, , setLocationID] = useInput("");
  const [name, nameChangeHandler, setName] = useInput("");
  const [address, addressChangeHandler, setAddress] = useInput("");
  const [contactPerson, contactChangeHandler, setContactPerson] = useInput("");
  const [phone, phoneChangeHandler, setPhone] = useInput("", true);
  const [locationData, setLocationData] = React.useState({ status: "Active" }); // menyimpan data lengkap lokasi, termasuk status. Ini berupa object. Ini adalah state utk status sebenarnya.
  const [loading, setLoading] = React.useState(false);
  const resetForm = useResetForm();

  React.useEffect(() => {
    if (isEdit && id) {
      const fetchLocationDetail = async () => {
        try {
          setLoading(true);
          const result = await getLocationById(id, refreshAccessToken);
          const currentStatus =
            result.data.location.status === true ||
            result.data.location.status === "Active"
              ? "Active"
              : "Inactive";
          setLocationID(result.data.location.location_id);
          setName(result.data.location.location_name);
          setAddress(result.data.location.address || "");
          setPhone(result.data.location.phone || "");
          setContactPerson(result.data.location.contact_person || "");
          setLocationData({ ...result.data.location, status: currentStatus });
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchLocationDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  const statusChangeHandler = useUpdateStatus(
    updateLocationStatus,
    setLocationData,
    "location_id",
    refreshAccessToken,
    () => navigate("/master/location"),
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
          location_name: name,
          address: address,
          contact_person: contactPerson,
          phone: phone,
          status: true,
          created_by: username,
        };
        const result = await postLocation(postPayload, refreshAccessToken);
        setLocationID(result.data.location_id);
      } else {
        const putPayload = {
          location_name: name,
          address: address,
          contact_person: contactPerson,
          phone: phone,
          changed_by: username,
        };
        await putLocationById(id, putPayload, refreshAccessToken);
      }
      await alertSuccess("Data berhasil disimpan");
      if (actionType === "SAVE_DATA") {
        return navigate(-1);
      } else {
        if (isEdit) {
          return navigate("/master/location/add");
        }
        resetForm([setName, setAddress, setContactPerson, setPhone], form);
        setLocationID("");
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
        title={isAdd ? "Add New Location Data" : "Edit Location Data"}
      />
      <form className="p-0 needs-validation" noValidate>
        <div className="row g-4">
          <div className="col-md-6">
            <FormContainer title="General Information">
              <div className="col-12">
                <InputGroup
                  label="No."
                  value={locationID}
                  disabled={true}
                  placeholder={isAdd ? "Auto generated" : ""}
                />
              </div>
              <div className="col-12">
                <InputGroup
                  label="Name"
                  value={name}
                  onChange={nameChangeHandler}
                  required={isAdd || isEdit}
                />
              </div>
              <div className="col-12">
                <InputGroup
                  label="Address"
                  value={address}
                  onChange={addressChangeHandler}
                />
              </div>
            </FormContainer>
          </div>
          <div className="col-md-6">
            <FormContainer title="Contact Person Information">
              <div className="col-12">
                <InputGroup
                  label="Contact Person"
                  value={contactPerson}
                  onChange={contactChangeHandler}
                />
              </div>
              <div className="col-12">
                <InputGroup
                  label="Phone"
                  value={phone}
                  onChange={phoneChangeHandler}
                  title={isAdd || isEdit ? "Hanya berisi 13 digit angka" : ""}
                  maxLength={13}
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
          status={locationData ? locationData.status : "Active"}
          onStatus={() =>
            statusChangeHandler({ ...locationData, location_id: locationID })
          }
          onCancel={() => navigate("/master/location")}
        />
      </form>
    </div>
  );
}

export default LocationForm;
