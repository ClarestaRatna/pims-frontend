// melakukan proses transformasi data sebelum dikirim ke prop option (di SelectGroup.jsx)
// data mentah (yang masih berbentuk object dengan format key: value) dipilih yang mana akan jadi value dan label untuk keperluan di SelectGroup (elemen HTML SELECT itu butuh value dan label)
// kita tentukan mana yang jadi ID (disimpan ke db) dan tampilan (yang dilihat user)
//  Jadi dropdown yang muncul di SelectGroup sudah disesuaikan dengan ini

function formatSelect(data, id, name, needId = false) {
  return data.map((item) => ({
    value: item[id],
    label: needId ? `${item[id]} - ${item[name]}` : item[name],
  }));
}
export { formatSelect };
