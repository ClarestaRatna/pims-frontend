// mendapatkan daftar unit (konversi) berdasarkan produk terpilih
// Fetch unit konversi saat product dipilih (saat edit di line item)
import { getUnitConversion } from "./api";
const getValidUnitsForProduct = async (
  productId,
  productData,
  unitOptions,
  refreshAccessToken,
) => {
  if (!productId || !productData.length) {
    return [];
  }
  const selected = productData.find((p) => p.product_id === productId);
  const baseUnit = selected
    ? {
        value: selected.unit_id,
        label: selected.unit_name,
        conversion_factor: 1,
      }
    : null;

  try {
    const convResult = await getUnitConversion(productId, refreshAccessToken);
    const conversions = (convResult.data.conversions || []).map((c) => ({
      value: c.unit_id,
      label: unitOptions.find((u) => u.value === c.unit_id)?.label || c.unit_id,
      conversion_factor: c.volume,
    }));
    const combined = baseUnit ? [baseUnit, ...conversions] : conversions;
    return [...new Map(combined.map((u) => [u.value, u])).values()];
  } catch {
    return baseUnit ? [baseUnit] : [];
  }
};

export default getValidUnitsForProduct;
