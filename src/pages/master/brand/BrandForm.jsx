import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import FormContainer from "../../../components/ui/FormContainer";
import FormFooter from "../../../components/ui/FormFooter";
import FormHeader from "../../../components/ui/FormHeader";
import InputGroup from "../../../components/ui/InputGroup";
import useInput from "../../../hooks/useInput";
import { getBrandById, postBrand, putBrandById } from "../../../utils/api";
import useResetForm from "../../../hooks/useResetForm";
import AuthContext from "../../../contexts/AuthContext";
import { alertError, alertSuccess } from "../../../utils/alert";

function BrandForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  const [brandID, , setBrandID] = useInput("");
  const [name, nameChangeHandler, setName] = useInput("");
  const [loading, setLoading] = React.useState(false);
  const resetForm = useResetForm();

  React.useEffect(() => {
    if (isEdit && id) {
      const fetchBrandDetail = async () => {
        try {
          setLoading(true);
          const result = await getBrandById(id, refreshAccessToken);
          setBrandID(result.data.brand.brand_id);
          setName(result.data.brand.brand_name);
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchBrandDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      return;
    }
    const username = user?.username || user?.name || "";
    const payload = {
      brand_name: name,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
    };
    try {
      if (isAdd) {
        const result = await postBrand(payload, refreshAccessToken);
        setBrandID(result.data.brand_id);
      } else {
        await putBrandById(id, payload, refreshAccessToken);
      }
      await alertSuccess("Data berhasil disimpan");
      if (actionType === "SAVE_DATA") {
        return navigate(-1);
      } else {
        if (isEdit) {
          return navigate("/master/brand/add");
        }
        resetForm([setName], form);
        setBrandID("");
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
      <FormHeader title={isAdd ? "Add New Brand Data" : "Edit Brand Data"} />
      <form className="p-0 needs-validation" noValidate>
        <div className="row">
          <div className="col-12">
            <FormContainer title="General Information">
              <div className="col-sm-6">
                <InputGroup
                  label="No."
                  value={brandID}
                  disabled={true}
                  placeholder={isAdd ? "Auto generated" : ""}
                />
              </div>
              <div className="col-sm-6">
                <InputGroup
                  label="Name"
                  value={name}
                  onChange={nameChangeHandler}
                  required={isAdd || isEdit}
                />
              </div>
            </FormContainer>
          </div>
        </div>
        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/master/brand")}
        />
      </form>
    </div>
  );
}

export default BrandForm;
