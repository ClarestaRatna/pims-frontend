import React from "react";
import { useSearchParams } from "react-router-dom";
// pemanfaatan paramKey agar bisa dipahai semua transaksi, misal ada yang ?name, ?location, dkk; jadi pemakaian lebih fleksibel.
function useSearchFilter(paramKey = "name") {
  const [searchParams, setSearchParams] = useSearchParams();
  const name = searchParams.get(paramKey) || ""; // perlu string kosong karena search parameter bersifat opsional. saat tidak ada url, maka name bernilai null. Jika null.toLowerCase(), maka bisa sebabkan error
  // fungsi untuk mengubah URL
  const changeSearchParams = React.useCallback(
    (keyword) => {
      const newParams = new URLSearchParams(searchParams); // salin params atau URL yang sudah ada
      if (keyword) {
        newParams.set([paramKey], keyword); // update paramKey ini
      } else {
        newParams.delete([paramKey]);
      }
      setSearchParams(newParams); // pemanfaatan tanda [] menandakan paramKey ini bersifat dinamis, kalau tanpa [] berarti nanti nama keynya adalah paramKey (jadi statis)
    },
    [paramKey, searchParams, setSearchParams],
  );
  return [name, changeSearchParams];
}
export default useSearchFilter;

// dengan new URLSearchParams(searchParams), semua filter yang sudah ada, disalin dulu sebelum diupdate, sehingga tidak saling menghapus (intinya bisa filter lebih dari satu)

// newParams adalah salinan dari semua query parameter yang aktif di URL saat ini, misalnya ada ?po_number=001&po_supplier=CV Mitra, maka newParams berisi keduanya
// newParams.set() adalah tambah atau update query params di newParams, kalau paramKey sudah ada, nilainya diupdate, kalau belum ada berarti tambah
// setSearchParams(newParams): perbarui URL di brouser dengan newParams
/*
Alur:
1. user ubah filter supplier
2. newParams salin url aktif (?po_number=001)
3. newParams.set tambah po_supplier=CV Mitra
4. URL jadi ?po_number=001&po_supplier=CV Mitra
5. filteredData dihitung ulang dengan kedua filter
*/

// berarti yang berada di newParams itu semuanya adalah untuk keperluan penulisan di address bar browser. newParams lebih seperti tempat simpan URL, .set lebih ke simpan ke newParams, dan setSearchParams lah yang menampilkan apa yang disimpan di newParams.
/**
 * analogi:
 * newParam: keranjang yang sudah berisi barang lama (query params yang sudah ada)
 * .set(): menambah atau mengganti barang di keranjag
 * .delete(): mengeluarkan barang daif keranjang
 * setSearchParams(): keranjang dikirim ke browser dan URL diperbarui
 */
