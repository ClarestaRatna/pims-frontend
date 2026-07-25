import React from "react";

function useInput(
  defaultValue = "",
  isNumberOnly = false, // untuk angka bulat (tanpa positif dan negatif)
  isPositiveNumberOnly = false, // untuk angka positif (boleh desimal)
) {
  const [value, setValue] = React.useState(defaultValue);
  const valueChangeHandler = (event) => {
    if (isNumberOnly) {
      setValue(event.target.value.replace(/\D/g, ""));
    } else if (isPositiveNumberOnly) {
      setValue(event.target.value.replace(/-/g, ""));
    } else {
      setValue(event.target.value);
    }
  };

  return [value, valueChangeHandler, setValue];
}

export default useInput;
