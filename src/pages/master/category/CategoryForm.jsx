import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import {
  getCategoryById,
  postCategory,
  putCategoryById,
} from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";
import FormContainer from "../../../components/ui/FormContainer";
import InputGroup from "../../../components/ui/InputGroup";
import FormFooter from "../../../components/ui/FormFooter";
import useResetForm from "../../../hooks/useResetForm";
import AuthContext from "../../../contexts/AuthContext";
import { alertError, alertSuccess } from "../../../utils/alert";

function CategoryForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  const [categoryID, , setCategoryID] = useInput("");
  const [name, nameChangeHandler, setName] = useInput("");
  const [loading, setLoading] = React.useState(false);
  const resetForm = useResetForm();

  React.useEffect(() => {
    if (isEdit && id) {
      const fetchCategoryDetail = async () => {
        try {
          setLoading(true);
          const result = await getCategoryById(id, refreshAccessToken);
          setCategoryID(result.data.category.category_id);
          setName(result.data.category.category_name);
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchCategoryDetail();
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
      category_name: name,
      ...(isAdd ? { created_by: username } : { changed_by: username }),
    };
    try {
      if (isAdd) {
        const result = await postCategory(payload, refreshAccessToken);
        setCategoryID(result.data.category_id);
      } else {
        await putCategoryById(id, payload, refreshAccessToken);
      }
      await alertSuccess("Data berhasil disimpan");
      if (actionType === "SAVE_DATA") {
        return navigate(-1);
      } else {
        if (isEdit) {
          return navigate("/master/category/add");
        }
        resetForm([setName], form);
        setCategoryID("");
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
        title={isAdd ? "Add New Category Data" : "Edit Category Data"}
      />
      <form className="p-0 needs-validation" noValidate>
        <div className="row">
          <div className="col-12">
            <FormContainer title="General Information">
              <div className="col-sm-6">
                <InputGroup
                  label="No."
                  value={categoryID}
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
          onCancel={() => navigate("/master/category")}
        />
      </form>
    </div>
  );
}

export default CategoryForm;
