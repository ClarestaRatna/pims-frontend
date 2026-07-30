import React from "react";
import Swal from "sweetalert2";

function useDeleteData(deleteAPI, refreshData, onRefresh, deletedBy) {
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
            // hapus di server; auto-refresh access token kalau 401 (unauthorized)
            await deleteAPI(id, onRefresh, deletedBy);
            if (refreshData) {
              // fetch ulang seluruh list dari server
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
    [onRefresh, refreshData, deleteAPI, deletedBy],
  );
  return deleteHandler;
}

export default useDeleteData;
