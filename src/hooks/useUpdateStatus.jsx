import React from "react";
import Swal from "sweetalert2";

// item: satu buah object (baris data yang anda klik di tabel) <- berarti lagi akses data yang sedang ada, item[info_record_id] = "MF-001"
// item[prevId] = target kita. ID dari baris yang kita klik
// prevData: berupa satu buah object tunggal, karena state di dalam component biasanya berupa object tunggal
// membaca string "Active" / "Inactive"

function useUpdateStatus(
  updateAPIStatus,
  setData,
  idKey,
  onRefresh,
  onSuccess,
) {
  const statusChangeHandler = React.useCallback(
    async (item) => {
      const isActive = item.status === "Active" || item.status === true;
      const newStatus = isActive ? "Inactive" : "Active";
      const currentID = item[idKey]; // ambil id dari item yang diklik

      Swal.fire({
        title: "Konfirmasi",
        text: `Apakah Anda yakin ${isActive ? "menonaktifkan" : "mengaktifkan"} data ${currentID}`,
        icon: "warning",
        confirmButtonText: "Ya",
        showCancelButton: true,
        cancelButtonText: "Batal",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await updateAPIStatus(currentID, newStatus, onRefresh);
            setData((prevData) => ({
              ...prevData,
              status: newStatus,
            }));
            Swal.fire(
              "Berhasil!",
              `Data telah ${isActive ? "dinonaktifkan" : "diaktifkan"}`,
              "success",
            );
          } catch (error) {
            console.error("Terjadi kesalahan: " + error.message);
            Swal.fire("Gagal!", error.message, "error");
          } finally {
            if (onSuccess) {
              onSuccess();
            }
          }
        }
      });
    },
    [idKey, setData, updateAPIStatus, onRefresh, onSuccess],
  );
  return statusChangeHandler;
}
export default useUpdateStatus;
// pakai useCallback karena ada mengembalikan fungsi yang di-pass ke FormFooter
