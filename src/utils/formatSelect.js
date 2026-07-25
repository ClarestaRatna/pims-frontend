// transformasi data mentah jadi {value, label) sebelum dikirim ke prop option (di SelectGroup.jsx)
// data mentah (yang masih berbentuk object dengan format key: value) dipilih yang mana akan jadi value (yang disimpan ke server) dan label (yang ditampilkan ke user) untuk keperluan di SelectGroup (elemen HTML SELECT itu butuh value dan label)
//  Jadi dropdown yang muncul di SelectGroup sudah disesuaikan dengan ini

function formatSelect(data, id, name, needId = false) {
  return data.map((item) => ({
    value: item[id],
    label: needId ? `${item[id]} - ${item[name]}` : item[name],
  }));
}

export { formatSelect };
