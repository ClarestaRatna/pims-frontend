import React from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../../contexts/AuthContext";
import { getUsers } from "../../../utils/api";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";

const roleLabel = {
  1: "Admin",
  2: "Staf Purchasing",
  3: "Staf Inventory",
  4: "Staf Toko",
};

function UserList() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const headers = ["No.", "Username", "Role", "Status", "Actions"];
  const columns = ["user_id", "username", "role_name", "status"];

  React.useEffect(() => {
    async function fetchUserData() {
      try {
        const result = await getUsers({}, refreshAccessToken);
        if (result.status === "success") {
          const userRoleName = result.data.users.map((user) => ({
            ...user,
            role_name: roleLabel[user.role_id] || user.role_id,
          }));
          setData(userRoleName);
        }
      } catch (error) {
        console.error("Gagal mengambil data: " + error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchUserData();
  }, [refreshAccessToken]);
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }

  return (
    <TablePageLayout
      title="User Data"
      table={
        <DataTable
          headers={headers}
          data={data}
          columns={columns}
          onAction={(item) => (
            <ActionButton
              showView={true}
              onView={() => navigate(`/users/view/${item.user_id}`)}
            />
          )}
        />
      }
      onAdd={() => navigate("/users/add")}
    />
  );
}

export default UserList;
