// untuk menarik data dari API dan menampilkannya di daftar
import React from "react";

function useFetchData(getData) {
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await getData();
      const formattedStatus = data.map((item) => {
        // jika ada properti status, jalankan format ini
        if ("status" in item) {
          return {
            ...item,
            status:
              item.status === true || item.status === "Active"
                ? "Active"
                : "Inactive",
          };
        }
        return item;
      });
      setData(formattedStatus);
    } catch (error) {
      console.error("Gagal mengambil data: " + error.message);
    } finally {
      setLoading(false);
    }
  }, [getData]);

  React.useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await getData();
        const formattedStatus = data.map((item) => {
          // jika ada properti status, jalankan format ini
          if ("status" in item) {
            return {
              ...item,
              status:
                item.status === true || item.status === "Active"
                  ? "Active"
                  : "Inactive",
            };
          }
          return item;
        });
        setData(formattedStatus);
      } catch (error) {
        console.error("Gagal mengambil data: " + error.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [getData]);

  return [data, loading, fetchData];
}
export default useFetchData;

// sistem menampilkan data -> user delete data -> jalan useDeleteData -> setelah berhasil dihapus, data di refresh ulang sebelum tampil kembali
