import React from "react";

function useToggleMenu() {
  const [openMenu, setOpenMenu] = React.useState(null);
  const toggleOpenMenu = (index) =>
    setOpenMenu(openMenu === index ? null : index);
  return [openMenu, toggleOpenMenu];
}

export default useToggleMenu;
