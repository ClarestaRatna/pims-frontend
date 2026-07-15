import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./components/layout/DashboardLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { getAccessToken } from "./utils/api";

import UserList from "./pages/master/user/UserList";
import ProductList from "./pages/master/product/ProductList";
import SupplierList from "./pages/master/supplier/SupplierList";
import UnitList from "./pages/master/unit/UnitList";
import BrandList from "./pages/master/brand/BrandList";
import LocationList from "./pages/master/location/LocationList";
import CategoryList from "./pages/master/category/CategoryList";
import CustomerList from "./pages/master/customer/CustomerList";

import UserForm from "./pages/master/user/UserForm";
import ProductForm from "./pages/master/product/ProductForm";
import SupplierForm from "./pages/master/supplier/SupplierForm";
import UnitForm from "./pages/master/unit/UnitForm";
import BrandForm from "./pages/master/brand/BrandForm";
import LocationForm from "./pages/master/location/LocationForm";
import CategoryForm from "./pages/master/category/CategoryForm";
import CustomerForm from "./pages/master/customer/CustomerForm";

import POList from "./pages/transactions/purchase-order/POList";
import IVList from "./pages/transactions/invoice-verification/IVList";
import GRList from "./pages/transactions/goods-receipt/GRList";
import SOList from "./pages/transactions/sales-order/SOList";
import PRList from "./pages/transactions/purchase-requisition/PRList";
import DOList from "./pages/transactions/delivery-order/DOList";
import STList from "./pages/transactions/stock-transfer/STList";
import SAList from "./pages/transactions/stock-adjustment/SAList";
import InvoiceList from "./pages/transactions/invoice/InvoiceList";
import NotificationList from "./pages/notifications/NotificationList";

import POForm from "./pages/transactions/purchase-order/POForm";
import IVForm from "./pages/transactions/invoice-verification/IVForm";
import GRForm from "./pages/transactions/goods-receipt/GRForm";
import SOForm from "./pages/transactions/sales-order/SOForm";
import PRForm from "./pages/transactions/purchase-requisition/PRForm";
import DOForm from "./pages/transactions/delivery-order/DOForm";
import STForm from "./pages/transactions/stock-transfer/STForm";
import SAForm from "./pages/transactions/stock-adjustment/SAForm";
import InvoiceForm from "./pages/transactions/invoice/InvoiceForm";

import PurchaseReport from "./pages/reports/purchasing-report/PurchaseReport";
import StockBalance from "./pages/reports/stock-balance/StockBalance";
import InventoryReport from "./pages/reports/inventory-report/InventoryReport";
import InventoryLedger from "./pages/reports/inventory-ledger/InvLedger";
import BlockStock from "./pages/reports/block-stock/BlockStock";
import AdjustmentReport from "./pages/reports/stock-adjustment-report/AdjustmentReport";

import PurchaseReportResult from "./pages/reports/purchasing-report/PurchaseReportResult";
import InventoryReportResult from "./pages/reports/inventory-report/InventoryReportResult";
import InventoryLedgerResult from "./pages/reports/inventory-ledger/InvLedgerResult";
import BlockStockResult from "./pages/reports/block-stock/BlockStockResult";
import AdjustmentReportResult from "./pages/reports/stock-adjustment-report/AdjustmentReportResult";

import ThemeContext from "./contexts/ThemeContext";
import AuthContext from "./contexts/AuthContext";

function App() {
  const isAuthorized = !!getAccessToken(); // kembalikan true jika ada access token
  const [theme, setTheme] = React.useState(() => {
    return localStorage.getItem("toggleTheme") || "light";
  });
  React.useEffect(() => {
    localStorage.setItem("toggleTheme", theme);
  }, [theme]);
  const toggleTheme = () =>
    setTheme((prevTheme) => {
      return prevTheme === "light" ? "dark" : "light";
    });
  const themeContextValue = React.useMemo(() => {
    return {
      theme,
      toggleTheme,
    };
  }, [theme]);
  const { accessToken } = React.useContext(AuthContext);
  return (
    <ThemeContext.Provider value={themeContextValue}>
      <Routes>
        {/* rute di bawah untuk melindungi halaman login agar tidak bisa diakses oleh orang yang sudah login. lalu user sudah masuk ke dashboard (sudah berhasil login), ia tidak bisa akses /login lagi */}
        <Route
          path="/login"
          element={!accessToken ? <LoginPage /> : <Navigate to="/" />}
        />
        {/* Rute untuk semua admin */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />

            {/* Rute untuk Registrasi */}
            <Route path="/users" element={<UserList />} />
            <Route
              path="/users/add"
              key="user-add"
              element={<UserForm mode="add" />}
            />
            <Route
              path="/users/view/:id"
              element={<UserForm key="user-view" mode="view" />}
            />
            {/* Rute untuk Notifikasi */}
            <Route path="/notifications" element={<NotificationList />} />
            {/* Rute untuk Master */}
            <Route path="/master/product" element={<ProductList />} />
            <Route path="/master/supplier" element={<SupplierList />} />
            <Route path="/master/unit" element={<UnitList />} />
            <Route path="/master/brand" element={<BrandList />} />
            <Route path="/master/location" element={<LocationList />} />
            <Route path="/master/category" element={<CategoryList />} />
            <Route path="/master/customer" element={<CustomerList />} />

            <Route
              path="/master/product/add"
              element={<ProductForm key="product-add" mode="add" />}
            />
            <Route
              path="/master/product/edit/:id"
              element={<ProductForm key="product-edit" mode="edit" />}
            />
            <Route
              path="/master/product/view/:id"
              element={<ProductForm mode="view" />}
            />
            <Route
              path="/master/supplier/add"
              element={<SupplierForm key="supplier-add" mode="add" />}
            />
            <Route
              path="/master/supplier/edit/:id"
              key="supplier-edit"
              supplier-edit
              element={<SupplierForm mode="edit" />}
            />
            <Route
              path="/master/supplier/view/:id"
              element={<SupplierForm mode="view" />}
            />
            <Route
              path="/master/unit/add"
              element={<UnitForm key="unit-add" mode="add" />}
            />
            <Route
              path="/master/unit/edit/:id"
              element={<UnitForm key="unit-edit" mode="edit" />}
            />
            <Route
              path="/master/brand/add"
              element={<BrandForm key="brand-add" mode="add" />}
            />
            <Route
              path="/master/brand/edit/:id"
              element={<BrandForm key="brand-edit" mode="edit" />}
            />
            <Route
              path="/master/location/add"
              element={<LocationForm key="location-add" mode="add" />}
            />
            <Route
              path="/master/location/edit/:id"
              element={<LocationForm key="location-edit" mode="edit" />}
            />
            <Route
              path="/master/category/add"
              element={<CategoryForm key="category-add" mode="add" />}
            />
            <Route
              path="/master/category/edit/:id"
              element={<CategoryForm key="category-edit" mode="edit" />}
            />
            <Route
              path="/master/customer/add"
              element={<CustomerForm key="customer-add" mode="add" />}
            />
            <Route
              path="/master/customer/edit/:id"
              element={<CustomerForm key="customer-edit" mode="edit" />}
            />
            <Route
              path="/master/customer/view/:id"
              element={<CustomerForm mode="view" />}
            />

            {/* Rute untuk Transactions */}
            <Route path="/transactions/purchase-order" element={<POList />} />
            <Route
              path="/transactions/invoice-verification"
              element={<IVList />}
            />
            <Route path="/transactions/goods-receipt" element={<GRList />} />
            <Route path="/transactions/sales-order" element={<SOList />} />
            <Route
              path="/transactions/purchase-requisition"
              element={<PRList />}
            />
            <Route path="/transactions/delivery-order" element={<DOList />} />
            <Route path="/transactions/stock-transfer" element={<STList />} />
            <Route path="/transactions/stock-adjustment" element={<SAList />} />
            <Route path="/transactions/invoice" element={<InvoiceList />} />

            <Route
              path="/transactions/purchase-order/add"
              element={<POForm key="po-add" mode="add" />}
            />
            <Route
              path="/transactions/purchase-order/edit/:id"
              element={<POForm key="po-edit" mode="edit" />}
            />
            <Route
              path="/transactions/purchase-order/view/:id"
              element={<POForm key="po-view" mode="view" />}
            />
            <Route
              path="/transactions/invoice-verification/add"
              element={<IVForm key="iv-add" mode="add" />}
            />
            <Route
              path="/transactions/invoice-verification/view/:id"
              element={<IVForm key="iv-view" mode="view" />}
            />
            <Route
              path="/transactions/goods-receipt/add"
              element={<GRForm mode="add" />}
            />
            <Route
              path="/transactions/goods-receipt/edit/:id"
              element={<GRForm key="gr-edit" mode="edit" />}
            />
            <Route
              path="/transactions/goods-receipt/view/:id"
              element={<GRForm key="gr-view" mode="view" />}
            />
            <Route
              path="/transactions/sales-order/add"
              element={<SOForm key="so-add" mode="add" />}
            />
            <Route
              path="/transactions/sales-order/edit/:id"
              element={<SOForm key="so-edit" mode="edit" />}
            />
            <Route
              path="/transactions/sales-order/view/:id"
              element={<SOForm key="so-view" mode="view" />}
            />
            <Route
              path="/transactions/purchase-requisition/add"
              element={<PRForm key="pr-add" mode="add" />}
            />
            <Route
              path="/transactions/purchase-requisition/edit/:id"
              element={<PRForm key="pr-edit" mode="edit" />}
            />
            <Route
              path="/transactions/purchase-requisition/view/:id"
              element={<PRForm key="pr-view" mode="view" />}
            />
            <Route
              path="/transactions/delivery-order/add"
              element={<DOForm key="do-add" mode="add" />}
            />
            <Route
              path="/transactions/delivery-order/edit/:id"
              element={<DOForm key="do-edit" mode="edit" />}
            />
            <Route
              path="/transactions/delivery-order/view/:id"
              element={<DOForm key="do-view" mode="view" />}
            />
            <Route
              path="/transactions/stock-transfer/add"
              element={<STForm key="st-add" mode="add" />}
            />
            <Route
              path="/transactions/stock-transfer/edit/:id"
              element={<STForm key="st-edit" mode="edit" />}
            />
            <Route
              path="/transactions/stock-transfer/view/:id"
              element={<STForm key="st-view" mode="view" />}
            />
            <Route
              path="/transactions/stock-adjustment/add"
              element={<SAForm key="sa-add" mode="add" />}
            />
            <Route
              path="/transactions/stock-adjustment/edit/:id"
              element={<SAForm key="sa-edit" mode="edit" />}
            />
            <Route
              path="/transactions/stock-adjustment/view/:id"
              element={<SAForm key="sa-view" mode="view" />}
            />
            <Route
              path="/transactions/invoice/add"
              element={<InvoiceForm key="inv-add" mode="add" />}
            />
            <Route
              path="/transactions/invoice/edit/:id"
              element={<InvoiceForm key="inv-edit" mode="edit" />}
            />
            <Route
              path="/transactions/invoice/view/:id"
              element={<InvoiceForm key="inv-view" mode="view" />}
            />

            {/* Rute untuk Reports */}
            <Route path="/reports/purchasing" element={<PurchaseReport />} />
            <Route
              path="/reports/purchasing/result"
              element={<PurchaseReportResult />}
            />
            <Route path="/reports/inventory" element={<InventoryReport />} />
            <Route
              path="/reports/inventory/result"
              element={<InventoryReportResult />}
            />
            <Route path="/reports/stock-balance" element={<StockBalance />} />
            <Route
              path="/reports/inventory-ledger"
              element={<InventoryLedger />}
            />
            <Route
              path="/reports/inventory-ledger/result"
              element={<InventoryLedgerResult />}
            />
            <Route path="/reports/block-stock" element={<BlockStock />} />
            <Route
              path="/reports/block-stock/result"
              element={<BlockStockResult />}
            />
            <Route
              path="/reports/stock-adjustment"
              element={<AdjustmentReport />}
            />
            <Route
              path="/reports/stock-adjustment/result"
              element={<AdjustmentReportResult />}
            />
          </Route>
        </Route>
        <Route
          path="*"
          element={<Navigate to={isAuthorized ? "/" : "/login"} replace />}
        />
      </Routes>
    </ThemeContext.Provider>
  );
}
export default App;
