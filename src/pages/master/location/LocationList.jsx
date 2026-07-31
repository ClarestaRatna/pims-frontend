import React from "react";
import DataTable from "../../../components/ui/DataTable";
import ActionButton from "../../../components/ui/ActionButton";
import FilterBar from "../../../components/ui/FilterBar";
import TablePageLayout from "../../../components/layout/TablePageLayout";
import { useNavigate } from "react-router-dom";
import { getLocations } from "../../../utils/api";
import AuthContext from "../../../contexts/AuthContext";
import useSearchFilter from "../../../hooks/useSearchFilter";

function LocationList() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const [keyword, setKeyword] = useSearchFilter("q");

  const columns = [
    "location_id",
    "location_name",
    "contact_person",
    "phone",
    "address",
    "status",
  ];
  const headers = [
    "No.",
    "Name",
    "Contact Person",
    "Phone",
    "Address",
    "Status",
    "Action",
  ];

  React.useEffect(() => {
    async function fetchLocationData() {
      try {
        const result = await getLocations({ q: keyword }, refreshAccessToken);
        if (result.status === "success") {
          setData(result.data.locations);
        }
      } catch (error) {
        console.error("Gagal mengambil data: ", error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchLocationData();
  }, [keyword, refreshAccessToken]);
  if (loading) {
    return <div className="p-5">Loading data...</div>;
  }
  return (
    <TablePageLayout
      title="Location Data"
      filterBar={
        <FilterBar
          defaultKeyword={keyword}
          search={(value) => setKeyword(value)}
        />
      }
      table={
        <DataTable
          headers={headers}
          data={data}
          columns={columns}
          onAction={(item) => (
            <ActionButton
              showEdit={true}
              onEdit={() =>
                navigate(`/master/location/edit/${item.location_id}`)
              }
            />
          )}
          numericColumns={[]}
        />
      }
      onAdd={() => navigate("/master/location/add")}
    />
  );
}

export default LocationList;
