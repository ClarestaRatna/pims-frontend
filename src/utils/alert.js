import Swal from "sweetalert2";

export const alertSuccess = (message) =>
  Swal.fire({
    icon: "success",
    title: "Berhasil",
    text: message,
    timer: 1500,
    showConfirmButton: false,
  });
export const alertError = (message) =>
  Swal.fire({ icon: "error", title: "Gagal", text: message });
export const alertConfirm = (message) =>
  Swal.fire({
    icon: "warning",
    title: "Konfirmasi",
    text: message,
    showCancelButton: true,
    confirmButtonText: "Ya",
    cancelButtonText: "Batal",
  });
