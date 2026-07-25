import React from "react";

function useResetForm() {
  // bungkus di dalam fungsi agar hanya dijalankan saat tombol diklik
  const resetForm = React.useCallback((setInput = [], formElement) => {
    setInput.forEach((input) => {
      if (typeof input === "function") {
        input("");
      }
    });
    if (formElement) {
      formElement.classList.remove("was-validated");
    }
  }, []);
  return resetForm;
}

export default useResetForm;
