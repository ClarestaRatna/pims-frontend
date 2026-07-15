// parameter data merupakan kumpulan object dengan semua field, filters hanya berisi field yang ingin difilter
function dataFilter(data, filters) {
  return data.filter((item) => {
    return Object.keys(filters).every((key) => {
      // jika filter kosong, tampil semua
      if (!filters[key]) {
        return true;
      }

      // mengecek apakah nilai item mengandung nilai filter
      const itemValue = (item[key] || "").toString().toLowerCase();
      const filterValue = filters[key].toString().toLowerCase();
      return itemValue.includes(filterValue);
    });
  });
}
export default dataFilter;

// Object.keys() memang mengubah key dari object menjadi array

// Object.keys(filters): mengambil semua key dari object filters, misal:
// filters = {
//   po_number: "001",
//   supplier: "CV Mitra",
//   status: "Open"
// }
// Object.keys(filters) = ["po_number", "supplier", "status"]

// key akan bernilai PO_ID, lalu PO_Date, lalu Supplier_Name, lalu Status

/**
 * .every(): semua kondisi harus terpenuhi
 */

/** cara baca
1. parameter data berupa array dengan kumpulan object untuk dummy data (berisi semua field), sedangkan parameter filters merupakan object yang berisi nama field yang mau difilter saja
2. mengembalikan item yang berisi object dengan nama properti-properti
3. lalu mengembalikan key yang merupakan array dari nama properti yang mau difilter, misalnya PO_ID
4. masuk ke percabangan, if(!filters[key]). jika filters["PO_ID"] = "", maka return true (loloskan semua, skip filter bawahnya)
5. ke bawah, const itemValue mengambil nilai dari item[PO_ID] dan filterValue merupakan nilai dari filters[PO_ID]
6. terakhir, mereka dicek apakah nilai item mengandung nilai filter
7. berulang ke index ke 1 dari array Object.keys(filters) yaitu supplier
 */