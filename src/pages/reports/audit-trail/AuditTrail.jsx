import React from "react";
import { useNavigate } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import SelectGroup from "../../../components/ui/SelectGroup";
import InputGroup from "../../../components/ui/InputGroup";
import AuthContext from "../../../contexts/AuthContext";
import { getAuditTrailEntityTypes, getUsers } from "../../../utils/api";
import useFetchOptions from "../../../hooks/useFetchOptions";

function AuditTrail() {
  const navigate = useNavigate();
  const { refreshAccessToken } = React.useContext(AuthContext);

  const [from, fromChangeHandler, setFrom] = useInput("");
  const [to, toChangeHandler, setTo] = useInput("");
  const [entityType, entityTypeChangeHandler, setEntityType] = useInput("");
  const [actor, actorChangeHandler, setActor] = useInput("");
  const [entityTypeOptions, setEntityTypeOptions] = React.useState([]);

  const userOptions = useFetchOptions(
    getUsers,
    "username",
    "username",
    false,
    refreshAccessToken,
    "users",
  );

  // ambil daftar jenus transaksi untuk dropdown filter
  React.useEffect(() => {
    const fetchEntityTypes = async () => {
      try {
        const result = await getAuditTrailEntityTypes(refreshAccessToken);
        const options = (result.data.entityTypes || []).map((label) => ({
          value: label,
          label,
        }));
        setEntityTypeOptions(options);
      } catch (error) {
        console.error("Gagal mengambil jenis transaksi:", error.message);
      }
    };
    fetchEntityTypes();
  }, [refreshAccessToken]);
  // reset pencarian
  const cancelHandler = () => {
    setFrom("");
    setTo("");
    setEntityType("");
    setActor("");
  };
  // tampilkan hasil pencarian
  const viewHandler = () => {
    const params = new URLSearchParams();
    if (from) {
      params.set("from", from);
    }
    if (to) {
      params.set("to", to);
    }
    if (entityType) {
      params.set("entity_type", entityType);
    }
    if (actor) {
      params.set("actor", actor);
    }
    navigate(`/reports/audit-trail/result?${params.toString()}`);
  };

  return (
    <div className="container-fluid p-4">
      <h4 className="fw-bold mb-4">Audit Trail</h4>
      <div className="card p-4" style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div className="mb-0">
          <InputGroup
            label="From"
            type="date"
            value={from}
            onChange={fromChangeHandler}
          />
        </div>
        <div className="mb-0">
          <InputGroup
            label="To"
            type="date"
            value={to}
            onChange={toChangeHandler}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Transaction Type"
            value={entityType}
            onChange={entityTypeChangeHandler}
            options={entityTypeOptions}
          />
        </div>
        <div className="mb-0">
          <SelectGroup
            label="Done By"
            value={actor}
            onChange={actorChangeHandler}
            options={userOptions}
          />
        </div>
        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="button"
            className="btn btn-primary px-4"
            onClick={viewHandler}
          >
            View
          </button>
          <button
            type="button"
            className="btn btn-danger px-4"
            onClick={cancelHandler}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuditTrail;
