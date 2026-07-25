import React from "react";
import { FaSearch } from "react-icons/fa";

function FilterBar({
  defaultKeyword,
  search,
  placeholder,
  children,
  className,
}) {
  const [keyword, setKeyword] = React.useState(defaultKeyword || "");
  const keywordChangeHandler = (event) => {
    setKeyword(event.target.value);
    // pencarian real time
    search(event.target.value); // membuat URL bisa berubah, karena search bernilai setSearchParams di induknya.
  };
  const submitHandler = (event) => {
    event.preventDefault();
  };
  /**
   * supaya kotak input otomatis bersih kembali saat user back browser (UI sinkron dengan URL)
   * useEffect berguna saat navigasi (back/link); bukan saat mengetik, saat back, hanya URL yang berubah, useEffect yang update setKeyword
   */
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setKeyword(defaultKeyword || "");
  }, [defaultKeyword]);
  return (
    <form onSubmit={submitHandler} className={`filter-bar ${className || ""}`}>
      <div>
        <div className="input-group">
          <span className="input-group-text">
            <FaSearch />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder={placeholder || "Search No. / Name"}
            value={keyword}
            onChange={keywordChangeHandler}
          />
        </div>
        <div className="extra-filters">{children}</div>
      </div>
    </form>
  );
}

export default FilterBar;
