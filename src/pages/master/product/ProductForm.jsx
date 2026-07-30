import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import useInput from "../../../hooks/useInput";
import {
  getBrands,
  getCategories,
  getProductById,
  getUnitConversion,
  getUnits,
  postProduct,
  postUnitConversion,
  putProductById,
  updateProductStatus,
  putUnitConvesionById,
} from "../../../utils/api";
import FormHeader from "../../../components/ui/FormHeader";
import FormContainer from "../../../components/ui/FormContainer";
import FormFooter from "../../../components/ui/FormFooter";
import InputGroup from "../../../components/ui/InputGroup";
import SelectGroup from "../../../components/ui/SelectGroup";
import ProductConversionInfo from "./ProductConversionInfo";
import useResetForm from "../../../hooks/useResetForm";
import useUpdateStatus from "../../../hooks/useUpdateStatus";
import useFetchOptions from "../../../hooks/useFetchOptions";
import AuthContext from "../../../contexts/AuthContext";
import { alertSuccess, alertError } from "../../../utils/alert";
import UnitConversionTable from "./UnitConversionTable";

function ProductForm({ mode = "add" }) {
  const isAdd = mode === "add";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshAccessToken, user } = React.useContext(AuthContext);

  const [stockCode, , setStockCode] = useInput("");
  const [category, categoryChangeHandler, setCategory] = useInput("");
  const [brand, brandChangeHandler, setBrand] = useInput("");
  const [description, descriptionChangeHandler, setDescription] = useInput("");
  const [fullDescription, fullDescriptionChangeHandler, setFullDescription] =
    useInput("");
  const [weight, weightChangeHandler, setWeight] = useInput("", false, true);
  const [height, heightChangeHandler, setHeight] = useInput("", false, true);
  const [width, widthChangeHandler, setWidth] = useInput("", false, true);
  const [baseUnit, baseUnitChangeHandler, setBaseUnit] = useInput("");
  const [minStock, minStockChangeHandler, setMinStock] = useInput("", true);
  const [weightPerUnit, weightPerUnitChangeHandler, setWeightPerUnit] =
    useInput("");
  const [conversion, setConversion] = React.useState([]); // berisi daftar konversi
  const [editConversionIndex, setEditConversionIndex] = React.useState(null);
  const [savingConversion, setSavingConversion] = React.useState(false);
  const [productData, setProductData] = React.useState({ status: "Active" });
  const [loading, setLoading] = React.useState(false);
  const resetForm = useResetForm();

  const categoryOptions = useFetchOptions(
    getCategories,
    "category_id",
    "category_name",
    false,
    refreshAccessToken,
    "categories",
  );
  const brandOptions = useFetchOptions(
    getBrands,
    "brand_id",
    "brand_name",
    false,
    refreshAccessToken,
    "brands",
  );
  const unitOptions = useFetchOptions(
    getUnits,
    "unit_id",
    "unit_name",
    false,
    refreshAccessToken,
    "units",
  );

  const getUnitName = (unitId) => {
    const found = unitOptions.find((option) => option.value === unitId);
    return found ? found.label : unitId;
  };
  const handleEditConversion = (index) => setEditConversionIndex(index);
  const handleSaveEditConversion = async (index) => {
    const conv = conversion[index];
    if (!conv.unit_id || !conv.volume) {
      return alertError("Unit dan Volume wajib diisi!");
    }
    if (conv.unit_id.toLowerCase() === baseUnit.toLowerCase()) {
      return alertError(
        `"${getUnitName(conv.unit_id)}" adalah unit terkecil. Tidak perlu ditambahkan lagi!`,
      );
    }
    const isUnitDuplicate = conversion.find(
      (c, i) =>
        i !== index && c.unit_id.toLowerCase() === conv.unit_id.toLowerCase(),
    );
    if (isUnitDuplicate) {
      return alertError(`"${getUnitName(conv.unit_id)}" sudah ada!`);
    }

    if (!conv.isNew) {
      const username = user?.username || user?.name || "";
      try {
        setSavingConversion(true);
        await putUnitConvesionById(
          id,
          conv.conversion_id,
          {
            unit_id: conv.unit_id,
            volume: parseInt(conv.volume),
            changed_by: username,
          },
          refreshAccessToken,
        );
      } catch (error) {
        setSavingConversion(false);
        return await alertError("Gagal menyimpan perubahan: " + error.message);
      }
      setSavingConversion(false);
    }
    setEditConversionIndex(null);
  };

  const calculateWeightInKg = React.useCallback(() => {
    if (!weight || !width || !height) {
      return 0;
    }
    const result =
      (parseFloat(weight) * parseFloat(width) * parseFloat(height)) / 10000000;
    return parseFloat(result.toFixed(4));
  }, [height, weight, width]);
  const addConversionHandler = (newConversion) =>
    setConversion((prevConversion) => {
      return [...prevConversion, newConversion];
    });
  const changeConversionHandler = (index, field, value) => {
    const updatedConversion = [...conversion];
    updatedConversion[index][field] = value;
    setConversion(updatedConversion);
  };

  React.useEffect(() => {
    const firstDescription = description || "";
    const weightInfo = weight ? ` ${weight} Gr ` : "";
    const dimensionInfo =
      height || width ? ` ${height || 0} x ${width || 0} cm` : "";
    setFullDescription((firstDescription + weightInfo + dimensionInfo).trim());
  }, [description, weight, height, width, setFullDescription]);
  React.useEffect(() => {
    const selectedUnit = unitOptions.find((opt) => opt.value === baseUnit);
    const selectedUnitName = selectedUnit
      ? selectedUnit.label.toLowerCase()
      : "";
    if (selectedUnitName.toLowerCase() === "lbr") {
      setWeightPerUnit(calculateWeightInKg());
    } else {
      setWeightPerUnit("");
    }
  }, [baseUnit, setWeightPerUnit, calculateWeightInKg, unitOptions]);
  React.useEffect(() => {
    if ((isEdit || isView) && id) {
      const fetchProductandConversionDetail = async () => {
        try {
          setLoading(true);
          // menjalankan kedua fetch secara bersamaan
          const [productRes, conversionRes] = await Promise.all([
            getProductById(id, refreshAccessToken),
            getUnitConversion(id, refreshAccessToken),
          ]);
          const product = productRes.data.product;
          const currentStatus =
            product.status === true || product.status === "Active"
              ? "Active"
              : "Inactive";
          setStockCode(product.product_id);
          setCategory(product.category_id);
          setBrand(product.brand_id);
          setDescription(product.first_description);
          setFullDescription(product.full_description);
          setWeight(product.weight);
          setHeight(product.height);
          setWidth(product.width);
          setBaseUnit(product.unit_id);
          setMinStock(product.min_stock);
          setWeightPerUnit(product.weight_per_base_unit);
          setProductData({ ...product, status: currentStatus });

          const conversions = conversionRes.data.conversions;
          const formattedConversion = conversions.map((conv) => ({
            conversion_id: conv.conversion_id,
            unit_id: conv.unit_id,
            volume: conv.volume,
            isNew: false,
            is_used: conv.is_used,
          }));
          setConversion(formattedConversion);
        } catch (error) {
          console.error("Gagal mengambil data detail: " + error.message);
        } finally {
          setLoading(false);
        }
      };
      fetchProductandConversionDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, isView]);

  const statusChangeHandler = useUpdateStatus(
    updateProductStatus,
    setProductData,
    "product_id",
    refreshAccessToken,
    () => navigate("/master/product"),
  );
  const deleteConversionHandler = (indexToDelete) =>
    setConversion((prevConversion) =>
      prevConversion.filter((_, index) => index !== indexToDelete),
    );
  const submitHandler = async (event, actionType) => {
    event.preventDefault();
    const form = event.currentTarget.closest("form");
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      return;
    }
    try {
      const username = user?.username || user?.name || "";
      if (isAdd) {
        const postPayload = {
          first_description: description,
          height: parseFloat(height) || null,
          width: parseFloat(width) || null,
          weight: parseFloat(weight) || null,
          brand_id: brand || null,
          category_id: category,
          unit_id: baseUnit,
          weight_per_base_unit: !isNaN(parseFloat(weightPerUnit))
            ? parseFloat(weightPerUnit)
            : null,
          full_description: fullDescription,
          min_stock: parseInt(minStock),
          status: true,
          created_by: username,
        };
        const result = await postProduct(postPayload, refreshAccessToken);
        const newProductId = result.data.product_id;
        setStockCode(newProductId);
        // tambah conversion setelah product berhasil disimpan
        for (const conv of conversion) {
          await postUnitConversion(
            newProductId,
            {
              unit_id: conv.unit_id,
              volume: conv.volume,
              created_by: username,
            },
            refreshAccessToken,
          );
        }
      } else {
        const putPayload = {
          first_description: description,
          height: parseFloat(height) || null,
          width: parseFloat(width) || null,
          weight: parseFloat(weight) || null,
          brand_id: brand || null,
          category_id: category,
          unit_id: baseUnit,
          weight_per_base_unit: !isNaN(parseFloat(weightPerUnit))
            ? parseFloat(weightPerUnit)
            : null,
          full_description: fullDescription,
          min_stock: parseInt(minStock),
          changed_by: username,
        };
        await putProductById(id, putPayload, refreshAccessToken);
        const newConversions = conversion.filter((conv) => conv.isNew);
        for (const conv of newConversions) {
          await postUnitConversion(
            id,
            {
              unit_id: conv.unit_id,
              volume: conv.volume,
              created_by: username,
            },
            refreshAccessToken,
          );
        }
      }
      await alertSuccess("Data berhasil disimpan");
      if (actionType === "SAVE_DATA") {
        return navigate(-1);
      } else {
        if (isEdit) {
          return navigate("/master/product/add");
        }
        resetForm(
          [
            setCategory,
            setBrand,
            setDescription,
            setWeight,
            setHeight,
            setWidth,
            setBaseUnit,
            setMinStock,
          ],
          form,
        );
        setStockCode("");
        setConversion([]);
      }
    } catch (error) {
      await alertError("Terjadi kesalahan: " + error.message);
    }
  };
  if (loading && !isAdd) {
    return <p className="p-5">Loading data...</p>;
  }

  return (
    <div className="container-fluid p-0" id="productForm">
      <FormHeader
        title={
          isAdd
            ? "Add New Product Data"
            : isEdit
              ? "Edit Product Data"
              : "View Product Data"
        }
        onEdit={isView ? () => navigate(`/master/product/edit/${id}`) : null}
      />
      <form className="p-0 needs-validation" noValidate>
        <div className="row">
          <div className="col-md-6">
            <FormContainer title="General Information">
              <div className="col-12">
                <InputGroup
                  label="Stock Code"
                  value={stockCode}
                  disabled={true}
                  placeholder={isAdd ? "Auto generated" : ""}
                />
              </div>
              <div className="col-md-6">
                {isView ? (
                  <InputGroup
                    label="Category"
                    value={
                      categoryOptions.find(
                        (option) => option.value === category,
                      )?.label || ""
                    }
                    disabled
                  />
                ) : (
                  <SelectGroup
                    label="Category"
                    value={category}
                    onChange={categoryChangeHandler}
                    options={categoryOptions}
                    required={isAdd || isEdit}
                    disabled={isView}
                  />
                )}
              </div>
              <div className="col-md-6">
                {isView ? (
                  <InputGroup
                    label="Brand"
                    value={
                      brandOptions.find((option) => option.value === brand)
                        ?.label || "-"
                    }
                    disabled
                  />
                ) : (
                  <SelectGroup
                    label="Brand"
                    value={brand}
                    onChange={brandChangeHandler}
                    options={brandOptions}
                    disabled={isView}
                  />
                )}
              </div>
              <div className="col-12">
                <InputGroup
                  label="First Description"
                  value={description}
                  onChange={descriptionChangeHandler}
                  required={isAdd || isEdit}
                  disabled={isView}
                />
              </div>
              <div className="form-floating col-12">
                <textarea
                  id="floatingTextarea"
                  className="form-control bg-light"
                  disabled
                  value={fullDescription}
                  onChange={fullDescriptionChangeHandler}
                  style={{ height: "100px" }}
                ></textarea>
                <label
                  htmlFor="floatingTextarea"
                  className="text-secondary-emphasis opacity-50 fw-medium"
                  style={{ marginLeft: "1.25rem" }}
                >
                  Full Description
                </label>
              </div>
            </FormContainer>
          </div>
          <div className="col-md-6">
            <FormContainer title="Physical Information">
              <div className="col-md-4">
                <InputGroup
                  label="Weight"
                  type="number"
                  value={weight}
                  onChange={weightChangeHandler}
                  placeholder="0.00"
                  unit="gr"
                  disabled={isView}
                />
              </div>
              <div className="col-md-4">
                <InputGroup
                  label="Height"
                  type="number"
                  value={height}
                  onChange={heightChangeHandler}
                  placeholder="0.00"
                  unit="cm"
                  disabled={isView}
                />
              </div>
              <div className="col-md-4">
                <InputGroup
                  label="Width"
                  type="number"
                  value={width}
                  onChange={widthChangeHandler}
                  placeholder="0.00"
                  unit="cm"
                  disabled={isView}
                />
              </div>
              <div className="col-12 mt-4">
                <div
                  className="bg-secondary-subtle border-0 p-2 mb-3"
                  style={{ marginInline: "-1rem" }}
                >
                  <h6 className="mb-0 fw-semibold text-secondary">
                    Unit & Stock Information
                  </h6>
                </div>
                <div className="row">
                  <div className="col-md-6">
                    {isView || isEdit ? (
                      <InputGroup
                        label="Base Unit"
                        value={getUnitName(baseUnit)}
                        disabled
                      />
                    ) : (
                      <SelectGroup
                        label="Base Unit"
                        value={baseUnit}
                        onChange={baseUnitChangeHandler}
                        options={unitOptions}
                        required={isAdd || isEdit}
                        disabled={isEdit || isView}
                      />
                    )}
                  </div>
                  <div className="col-md-6">
                    <InputGroup
                      label="Minimum Stock"
                      type="number"
                      step={1}
                      value={minStock}
                      onChange={minStockChangeHandler}
                      unit={baseUnit ? getUnitName(baseUnit) : ""}
                      placeholder="0"
                      required={isAdd || isEdit}
                      disabled={isView}
                    />
                  </div>
                  <div className="col-md-6">
                    <InputGroup
                      label="Weight per Base Unit"
                      className="text-secondary-emphasis opacity-75 border-2"
                      value={weightPerUnit}
                      onChange={weightPerUnitChangeHandler}
                      disabled={true}
                    />
                  </div>
                  <div className="col-12 mt-2">
                    <ProductConversionInfo
                      mode={mode}
                      baseUnit={baseUnit}
                      conversion={conversion}
                      onAdd={addConversionHandler}
                      unitOptions={unitOptions}
                    />
                  </div>
                </div>
              </div>
            </FormContainer>
          </div>
        </div>

        <div className="row mt-3">
          <div className="col-12">
            <UnitConversionTable
              mode={mode}
              baseUnit={baseUnit}
              conversion={conversion}
              onChange={changeConversionHandler}
              unitOptions={unitOptions}
              editIndex={editConversionIndex}
              onSaveEdit={handleSaveEditConversion}
              onEdit={handleEditConversion}
              isSaving={savingConversion}
              onDelete={deleteConversionHandler}
            />
          </div>
        </div>

        <FormFooter
          mode={mode}
          onSave={(event) => submitHandler(event, "SAVE_DATA")}
          onSaveAndNew={(event) => submitHandler(event, "SAVE_AND_NEW_DATA")}
          onCancel={() => navigate("/master/product")}
          showStatus={isEdit}
          status={productData ? productData.status : "Active"}
          onStatus={() =>
            statusChangeHandler({ ...productData, product_id: stockCode })
          }
        />
      </form>
    </div>
  );
}

export default ProductForm;
