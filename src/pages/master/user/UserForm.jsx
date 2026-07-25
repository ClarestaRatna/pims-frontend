import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import useInput from "../../../hooks/useInput";
import useResetForm from "../../../hooks/useResetForm";
import {
  getUserById,
  postUser,
  updateUserStatus,
  updateUserPassword,
} from "../../../utils/api";
import useUpdateStatus from "../../../hooks/useUpdateStatus";
import { alertSuccess, alertError } from "../../../utils/alert";
import FormHeader from "../../../components/ui/FormHeader";
import FormContainer from "../../../components/ui/FormContainer";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import FormFooter from "../../../components/ui/FormFooter";

const roleLabel = {
  1: "Admin",
  2: "Admin Purchasing",
  3: "Admin Inventory",
  4: "Admin Toko",
};
const roleOptions = [
  { value: "2", label: "Admin Purchasing" },
  { value: "3", label: "Admin Inventory" },
  { value: "4", label: "Admin Toko" },
];

function UserForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isView = mode === "view";

  const { id } = useParams();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const navigate = useNavigate();
  const resetForm = useResetForm();

  const [userId, , setUserId] = useInput("");
  const [username, usernameChangeHandler, setUsername] = useInput("");
  const [password, passwordChangeHandler, setPassword] = useInput("");
  const [roleId, roleIdChangeHandler, setRoleId] = useInput("");
  const [userData, setUserData] = React.useState({ status: "Active" });
  const [loading, setLoading] = React.useState(false);

  // Change Password
  const [showChangePasswordModal, setShowChangePasswordModal] =
    React.useState(false);
  const [newPassword, newPasswordChangeHandler, setNewPassword] = useInput("");
  const [confirmPassword, confirmPasswordChangeHandler, setConfirmPassword] =
    useInput("");

  React.useEffect(() => {
    if (isView && id) {
      const fetchUserDetail = async () => {
        try {
          setLoading(true);
          const result = await getUserById(id, refreshAccessToken);
          const user = result.data.user;
          setUserId(user.user_id);
          setUsername(user.username);
          setRoleId(user.role_id);
          const currentStatus =
            user.status === true || user.status === "Active"
              ? "Active"
              : "Inactive";
          setUserData({ ...user, status: currentStatus });
        } catch (error) {
          console.error("Gagal mengambil data: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchUserDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isView]);

  const statusChangeHandler = useUpdateStatus(
    updateUserStatus,
    setUserData,
    "user_id",
    refreshAccessToken,
    () => navigate("/users"),
  );

  const changePasswordSubmitHandler = async (event) => {
    event.preventDefault();
    if (!newPassword || !confirmPassword) {
      return alertError("Field wajib diisi!");
    }
    if (newPassword !== confirmPassword) {
      return alertError("Konfirmasi password tidak cocok");
    }
    try {
      await updateUserPassword(
        userId,
        { new_password: newPassword, confirm_password: confirmPassword },
        refreshAccessToken,
      );
      setShowChangePasswordModal(false);
      setNewPassword("");
      setConfirmPassword("");
      await alertSuccess("Password berhasil direset");
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };

  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      return;
    }
    const payload = {
      username,
      password,
      role_id: parseInt(roleId),
    };
    try {
      const result = await postUser(payload, refreshAccessToken);
      setUserId(result.data.user_id);
      await alertSuccess("User berhasil didaftarkan");
      if (actionType === "SAVE_DATA") {
        return navigate(-1);
      } else {
        resetForm([setUsername, setPassword, setRoleId], form);
        setUserId("");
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
      <FormHeader title={isAdd ? "Register New User" : "View User Data"} />
      <form className="p-0 needs-validation" noValidate>
        <div className="row">
          <div className="col-12">
            <FormContainer title="General Information">
              <div className="col-sm-6">
                <InputGroup
                  label="No."
                  value={userId}
                  disabled={true}
                  placeholder={isAdd ? "Auto generated" : ""}
                />
              </div>
              <div className="col-sm-6">
                {isView ? (
                  <InputGroup
                    label="Role"
                    disabled={true}
                    value={roleLabel[roleId] || roleId}
                  />
                ) : (
                  <SelectGroup
                    label="Role"
                    value={roleId}
                    onChange={roleIdChangeHandler}
                    options={roleOptions}
                    required={isAdd}
                    disabled={isView}
                  />
                )}
              </div>
              <div className="col-sm-6">
                <InputGroup
                  label="Username"
                  value={username}
                  onChange={usernameChangeHandler}
                  required={isAdd}
                  disabled={isView}
                />
              </div>
              {isAdd && (
                <div className="col-sm-6">
                  <InputGroup
                    label="Password"
                    type="password"
                    value={password}
                    onChange={passwordChangeHandler}
                    required={isAdd}
                  />
                </div>
              )}
            </FormContainer>
          </div>
        </div>
        {isView ? (
          <div className="d-flex gap-3 mt-4 justify-content-end">
            <button
              type="button"
              onClick={() => navigate("/users")}
              className="btn btn-danger fw-bold py-2 px-4"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setShowChangePasswordModal(true)}
              className="btn btn-outline-primary fw-bold py-2 px-4"
            >
              Reset Password
            </button>
            <button
              type="button"
              title={
                userData.status === "Active"
                  ? "Deactivate User"
                  : "Activate User"
              }
              onClick={() =>
                statusChangeHandler({ ...userData, user_id: userId })
              }
              className={`btn fw-bold py-2 px-4 ${
                userData.status === "Active" ? "btn-secondary" : "btn-success"
              }`}
            >
              {userData.status === "Active"
                ? "Inactivate Data"
                : "Activate Data"}
            </button>
          </div>
        ) : (
          <FormFooter
            mode={mode}
            onSave={(event) => submitHandler(event, "SAVE_DATA")}
            onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
            onCancel={() => navigate("/users")}
          />
        )}
      </form>
      {showChangePasswordModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Reset Password</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowChangePasswordModal(false)}
                ></button>
              </div>
              <form
                onSubmit={changePasswordSubmitHandler}
                className="needs-validation"
                noValidate
              >
                <div className="modal-body">
                  <div className="mb-3">
                    <InputGroup
                      label="Password baru"
                      type="password"
                      value={newPassword}
                      onChange={newPasswordChangeHandler}
                      required={true}
                    />
                  </div>
                  <div className="mb-3">
                    <InputGroup
                      label="Konfirmasi Password"
                      type="password"
                      value={confirmPassword}
                      onChange={confirmPasswordChangeHandler}
                      required={true}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowChangePasswordModal(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-primary">Reset</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserForm;
