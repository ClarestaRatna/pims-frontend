import React from "react";
import { generateTransactionID } from "../utils/autoGenerateTransactionID";

function useGenerateTransactionID({
  isAdd,
  fetchLastIDAPI,
  transactionType,
  transactionDate,
}) {
  const [dataID, setDataID] = React.useState("");
  const autoGenerateTransactionID = React.useCallback(async () => {
    if (!isAdd) {
      return;
    }
    try {
      // const data = { last_id: null };
      const data = await fetchLastIDAPI();
      const newID = generateTransactionID(
        data.last_id,
        transactionType,
        transactionDate,
      );
      // jika form masih kosong
      if (!dataID) {
        setDataID(newID);
      } else {
        if (
          dataID.split("/")[3] !== newID.split("/")[3] ||
          dataID.split("/")[4] !== newID.split("/")[4]
        ) {
          setDataID(newID);
        }
      }
    } catch (error) {
      console.error("Gagal mengambil ID: " + error.message);
      setDataID("");
    }
  }, [
    isAdd,
    fetchLastIDAPI,
    transactionType,
    transactionDate,
    dataID,
    setDataID,
  ]);

  React.useEffect(() => {
    const generate = () => {
      autoGenerateTransactionID();
    };
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdd, transactionDate]);

  return [dataID, setDataID, autoGenerateTransactionID];
}
export default useGenerateTransactionID;
