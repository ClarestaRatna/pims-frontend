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