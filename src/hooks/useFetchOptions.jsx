import React from "react";
import { formatSelect } from "../utils/formatSelect";

// untuk menampilkan daftar dropdown dengan format ID - Name
function useFetchOptions(
  getData,
  idKey,
  nameKey,
  needId = false,
  onRefresh,
  dataKey,
  params = {},
) {
  const [dataOptions, setDataOptions] = React.useState([]);
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getData(params, onRefresh);
        // handle dua kemungkinan: result sudah array, atau masih object
        const rawData = Array.isArray(result) ? result : result.data[dataKey];
        const transformationData = formatSelect(
          rawData,
          idKey,
          nameKey,
          needId,
        );
        setDataOptions(transformationData);
      } catch (error) {
        console.error("Gagal mengambil data: " + error.message);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getData, idKey, nameKey, needId, onRefresh, dataKey]);
  return dataOptions;
}

export default useFetchOptions;
