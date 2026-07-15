import React from "react";
import Swal from "sweetalert2";

function useDeleteData(deleteAPI, refreshData, onRefresh) {
  const deleteHandler = React.useCallback(
    async (id) => {
      Swal.fire({
        title: "Konfirmasi Penghapusan",
        text: "Apakah Anda yakin menghapus data secara permanen?",
        icon: "warning",
        confirmButtonText: "Ya",
        confirmButtonColor: "#dc3545",
        showCancelButton: true,
        cancelButtonText: "Batal",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await deleteAPI(id, onRefresh);
            // untuk hapus dari state lokal di transaksi tersebut juga
            if (refreshData) {
              await refreshData(id);
            }
            Swal.fire({
              title: "Berhasil!",
              text: "Data berhasil dihapus.",
              icon: "success",
              timer: 1500,
            });
          } catch (error) {
            console.error(error);
            Swal.fire("Gagal!", "Data gagal dihapus.", "error");
          }
        }
      });
    },
    [onRefresh, refreshData, deleteAPI],
  );
  return deleteHandler;
}
export default useDeleteData;
