import React from "react";
import { useSearchParams } from "react-router-dom";
// pemanfaatan paramKey agar bisa dipahai semua transaksi, misal ada yang ?name, ?location, dkk; jadi pemakaian lebih fleksibel.
function useSearchFilter(paramKey = "name") {
  const [searchParams, setSearchParams] = useSearchParams();
  // perlu string kosong karena search parameter bersifat opsional. saat tidak ada url, maka name bernilai null. Jika null.toLowerCase(), maka bisa sebabkan error
  const name = searchParams.get(paramKey) || "";
  // fungsi untuk mengubah URL
  const changeSearchParams = React.useCallback(
    (keyword) => {
      /**
       * salin dulu params yang sudah ada, supaya filter lain di URL tidak ikut terhapus
       * contoh: ?po_number=001 -> user ubah filter supplier -> jadi ?po_number=001&po_supplier=CV%20Mitra
       * newParams adalah salinan dari semua query parameter yang aktif di URL saat ini, misalnya ada ?po_number=001&po_supplier=CV Mitra, maka newParams berisi keduanya
       */
      const newParams = new URLSearchParams(searchParams);
      if (keyword) {
        // menambah atau mengganti query params
        newParams.set([paramKey], keyword);
      } else {
        // .delete(): hapus query params
        newParams.delete([paramKey]);
      }
      // dikirim ke browser dan URL diperbarui
      setSearchParams(newParams);
    },
    [paramKey, searchParams, setSearchParams],
  );
  return [name, changeSearchParams];
}

export default useSearchFilter;
