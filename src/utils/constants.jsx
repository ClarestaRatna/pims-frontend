import { FaDatabase, FaFile, FaReceipt, FaUserCog } from "react-icons/fa";
export const role_menu = {
  admin: [
    {
      menu: "Settings",
      icon: <FaUserCog />,
      items: [
        {
          label: "User Management",
          path: "/users",
        },
        {
          label: "Register",
          path: "/users/add",
          hidden: true,
        },
        {
          label: "View User",
          path: "/users/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Master",
      icon: <FaDatabase />,
      items: [
        {
          label: "Product",
          path: "/master/product",
        },
        {
          label: "Supplier",
          path: "/master/supplier",
        },
        {
          label: "Customer",
          path: "/master/customer",
        },
        {
          label: "Unit",
          path: "/master/unit",
        },
        {
          label: "Brand",
          path: "/master/brand",
        },
        {
          label: "Location",
          path: "/master/location",
        },
        {
          label: "Category",
          path: "/master/category",
        },
        { label: "Add Product", path: "/master/product/add", hidden: true },
        { label: "Add Supplier", path: "/master/supplier/add", hidden: true },
        { label: "Add Customer", path: "/master/customer/add", hidden: true },
        { label: "Add Unit", path: "/master/unit/add", hidden: true },
        { label: "Add Brand", path: "/master/brand/add", hidden: true },
        { label: "Add Location", path: "/master/location/add", hidden: true },
        { label: "Add Category", path: "/master/category/add", hidden: true },
        {
          label: "Edit Product",
          path: "/master/product/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Supplier",
          path: "/master/supplier/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Customer",
          path: "/master/customer/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Unit",
          path: "/master/unit/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Brand",
          path: "/master/brand/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Location",
          path: "/master/location/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Category",
          path: "/master/category/edit/:id",
          hidden: true,
        },
        {
          label: "View Product",
          path: "/master/product/view/:id",
          hidden: true,
        },
        {
          label: "View Supplier",
          path: "/master/supplier/view/:id",
          hidden: true,
        },
        {
          label: "View Customer",
          path: "/master/customer/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Transactions",
      icon: <FaReceipt />,
      items: [
        {
          label: "Purchase Requisition",
          path: "/transactions/purchase-requisition",
        },
        { label: "Purchase Order", path: "/transactions/purchase-order" },
        { label: "Goods Receipt", path: "/transactions/goods-receipt" },
        {
          label: "Invoice Verification",
          path: "/transactions/invoice-verification",
        },
        {
          label: "Sales Order",
          path: "/transactions/sales-order",
        },
        {
          label: "Delivery Order",
          path: "/transactions/delivery-order",
        },
        {
          label: "Stock Transfer",
          path: "/transactions/stock-transfer",
        },
        {
          label: "Stock Adjustment",
          path: "/transactions/stock-adjustment",
        },
        {
          label: "Invoice",
          path: "/transactions/invoice",
          hidden: true,
        },
        {
          label: "Add Purchase Requisition",
          path: "/transactions/purchase-requisition/add",
          hidden: true,
        },
        {
          label: "Add Purchase Order",
          path: "/transactions/purchase-order/add",
          hidden: true,
        },
        {
          label: "Add Goods Receipt",
          path: "/transactions/goods-receipt/add",
          hidden: true,
        },
        {
          label: "Add Invoice Verification",
          path: "/transactions/invoice-verification/add",
          hidden: true,
        },
        {
          label: "Add Sales Order",
          path: "/transactions/sales-order/add",
          hidden: true,
        },
        {
          label: "Add Delivery Order",
          path: "/transactions/delivery-order/add",
          hidden: true,
        },
        {
          label: "Add Stock Transfer",
          path: "/transactions/stock-transfer/add",
          hidden: true,
        },
        {
          label: "Add Stock Adjustment",
          path: "/transactions/stock-adjustment/add",
          hidden: true,
        },
        {
          label: "Add Invoice",
          path: "/transactions/invoice/add",
          hidden: true,
        },
        {
          label: "Edit Purchase Requisition",
          path: "/transactions/purchase-requisition/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Purchase Order",
          path: "/transactions/purchase-order/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Goods Receipt",
          path: "/transactions/goods-receipt/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Sales Order",
          path: "/transactions/sales-order/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Delivery Order",
          path: "/transactions/delivery-order/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Stock Transfer",
          path: "/transactions/stock-transfer/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Stock Adjustment",
          path: "/transactions/stock-adjustment/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Invoice",
          path: "/transactions/invoice/edit/:id",
          hidden: true,
        },
        {
          label: "View Purchase Requisition",
          path: "/transactions/purchase-requisition/view/:id",
          hidden: true,
        },
        {
          label: "View Purchase Order",
          path: "/transactions/purchase-order/view/:id",
          hidden: true,
        },
        {
          label: "View Goods Receipt",
          path: "/transactions/goods-receipt/view/:id",
          hidden: true,
        },
        {
          label: "View Invoice Verification",
          path: "/transactions/invoice-verification/view/:id",
          hidden: true,
        },
        {
          label: "View Sales Order",
          path: "/transactions/sales-order/view/:id",
          hidden: true,
        },
        {
          label: "View Delivery Order",
          path: "/transactions/delivery-order/view/:id",
          hidden: true,
        },
        {
          label: "View Stock Transfer",
          path: "/transactions/stock-transfer/view/:id",
          hidden: true,
        },
        {
          label: "View Stock Adjustment",
          path: "/transactions/stock-adjustment/view/:id",
          hidden: true,
        },
        {
          label: "View Invoice",
          path: "/transactions/invoice/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Reports",
      icon: <FaFile />,
      items: [
        {
          label: "Purchasing Report",
          path: "/reports/purchasing",
        },
        {
          label: "Inventory Report",
          path: "/reports/inventory",
          hidden: true,
        },
        {
          label: "Inventory Ledger",
          path: "/reports/inventory-ledger",
        },
        {
          label: "Block Stock",
          path: "/reports/block-stock",
          hidden: true,
        },
        {
          label: "Stock Balance",
          path: "/reports/stock-balance",
        },
        {
          label: "Stock Adjustment",
          path: "/reports/stock-adjustment",
        },
        {
          label: "Purchasing Report Result",
          path: "/reports/purchasing/result",
          hidden: true,
        },
        {
          label: "Inventory Report Result",
          path: "/reports/inventory/result",
          hidden: true,
        },
        {
          label: "Inventory Ledger Result",
          path: "/reports/inventory-ledger/result",
          hidden: true,
        },
        {
          label: "Block Stock Result",
          path: "/reports/block-stock/result",
          hidden: true,
        },
        {
          label: "Stock Adjustment Report Result",
          path: "/reports/stock-adjustment/result",
          hidden: true,
        },
      ],
    },
    {
      menu: "Notifications",
      items: [
        {
          label: "Notification",
          path: "/notifications",
          hidden: true,
        },
      ],
      hidden: true,
    },
  ],
  purchasing: [
    {
      menu: "Master",
      icon: <FaDatabase />,
      items: [
        {
          label: "Product",
          path: "/master/product",
        },
        {
          label: "Supplier",
          path: "/master/supplier",
        },
        {
          label: "Unit",
          path: "/master/unit",
        },
        {
          label: "Brand",
          path: "/master/brand",
        },
        {
          label: "Location",
          path: "/master/location",
        },
        {
          label: "Category",
          path: "/master/category",
        },
        {
          label: "Add Product",
          path: "/master/product/add",
          hidden: true,
        },
        {
          label: "Add Supplier",
          path: "/master/supplier/add",
          hidden: true,
        },
        {
          label: "Add Unit",
          path: "/master/unit/add",
          hidden: true,
        },
        {
          label: "Add Brand",
          path: "/master/brand/add",
          hidden: true,
        },
        {
          label: "Add Location",
          path: "/master/location/add",
          hidden: true,
        },
        {
          label: "Add Category",
          path: "/master/category/add",
          hidden: true,
        },
        {
          label: "Edit Product",
          path: "/master/product/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Supplier",
          path: "/master/supplier/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Unit",
          path: "/master/unit/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Brand",
          path: "/master/brand/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Location",
          path: "/master/location/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Category",
          path: "/master/category/edit/:id",
          hidden: true,
        },
        {
          label: "View Product",
          path: "/master/product/view/:id",
          hidden: true,
        },
        {
          label: "View Supplier",
          path: "/master/supplier/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Transactions",
      icon: <FaReceipt />,
      items: [
        {
          label: "Purchase Order",
          path: "/transactions/purchase-order",
        },
        {
          label: "Invoice Verification",
          path: "/transactions/invoice-verification",
        },
        {
          label: "Goods Receipt",
          path: "/transactions/goods-receipt",
        },
        {
          label: "Sales Order",
          path: "/transactions/sales-order",
        },
        {
          label: "Add Purchase Order",
          path: "/transactions/purchase-order/add",
          hidden: true,
        },
        {
          label: "Add Invoice Verification",
          path: "/transactions/invoice-verification/add",
          hidden: true,
        },
        {
          label: "Edit Purchase Order",
          path: "/transactions/purchase-order/edit/:id",
          hidden: true,
        },
        {
          label: "View Purchase Order",
          path: "/transactions/purchase-order/view/:id",
          hidden: true,
        },
        {
          label: "View Invoice Verification",
          path: "/transactions/invoice-verification/view/:id",
          hidden: true,
        },
        {
          label: "View Goods Receipt",
          path: "/transactions/goods-receipt/view/:id",
          hidden: true,
        },
        {
          label: "View Sales Order",
          path: "/transactions/sales-order/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Reports",
      icon: <FaFile />,
      items: [
        {
          label: "Purchasing Report",
          path: "/reports/purchasing",
        },
        {
          label: "Stock Balance",
          path: "/reports/stock-balance",
        },
        {
          label: "Purchasing Report Result",
          path: "/reports/purchasing/result",
          hidden: true,
        },
      ],
    },
    {
      menu: "Notifications",
      items: [
        {
          label: "Notification",
          path: "/notifications",
          hidden: true,
        },
      ],
      hidden: true,
    },
  ],
  inventory: [
    {
      menu: "Master",
      icon: <FaDatabase />,
      items: [
        {
          label: "Product",
          path: "/master/product",
        },
        {
          label: "Unit",
          path: "/master/unit",
        },
        {
          label: "Brand",
          path: "/master/brand",
        },
        {
          label: "Location",
          path: "/master/location",
        },
        {
          label: "Category",
          path: "/master/category",
        },
        {
          label: "Add Product",
          path: "/master/product/add",
          hidden: true,
        },
        {
          label: "Add Unit",
          path: "/master/unit/add",
          hidden: true,
        },
        {
          label: "Add Brand",
          path: "/master/brand/add",
          hidden: true,
        },
        {
          label: "Add Location",
          path: "/master/location/add",
          hidden: true,
        },
        {
          label: "Add Category",
          path: "/master/category/add",
          hidden: true,
        },
        {
          label: "Edit Product",
          path: "/master/product/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Unit",
          path: "/master/unit/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Brand",
          path: "/master/brand/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Location",
          path: "/master/location/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Category",
          path: "/master/category/edit/:id",
          hidden: true,
        },
        {
          label: "View Product",
          path: "/master/product/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Transactions",
      icon: <FaReceipt />,
      items: [
        {
          label: "Purchase Requisition",
          path: "/transactions/purchase-requisition",
        },
        {
          label: "Goods Receipt",
          path: "/transactions/goods-receipt",
        },
        {
          label: "Delivery Order",
          path: "/transactions/delivery-order",
        },
        {
          label: "Stock Transfer",
          path: "/transactions/stock-transfer",
        },
        {
          label: "Stock Adjustment",
          path: "/transactions/stock-adjustment",
        },
        {
          label: "Sales Order",
          path: "/transactions/sales-order",
        },
        {
          label: "Add Purchase Requisition",
          path: "/transactions/purchase-requisition/add",
          hidden: true,
        },
        {
          label: "Add Goods Receipt",
          path: "/transactions/goods-receipt/add",
          hidden: true,
        },
        {
          label: "Add Delivery Order",
          path: "/transactions/delivery-order/add",
          hidden: true,
        },
        {
          label: "Add Stock Transfer",
          path: "/transactions/stock-transfer/add",
          hidden: true,
        },
        {
          label: "Add Stock Adjustment",
          path: "/transactions/stock-adjustment/add",
          hidden: true,
        },
        {
          label: "Edit Purchase Requisition",
          path: "/transactions/purchase-requisition/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Goods Receipt",
          path: "/transactions/goods-receipt/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Delivery Order",
          path: "/transactions/delivery-order/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Stock Transfer",
          path: "/transactions/stock-transfer/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Stock Adjustment",
          path: "/transactions/stock-adjustment/edit/:id",
          hidden: true,
        },

        {
          label: "View Purchase Requisition",
          path: "/transactions/purchase-requisition/view/:id",
          hidden: true,
        },
        {
          label: "View Goods Receipt",
          path: "/transactions/goods-receipt/view/:id",
          hidden: true,
        },
        {
          label: "View Delivery Order",
          path: "/transactions/delivery-order/view/:id",
          hidden: true,
        },
        {
          label: "View Stock Transfer",
          path: "/transactions/stock-transfer/view/:id",
          hidden: true,
        },
        {
          label: "View Stock Adjustment",
          path: "/transactions/stock-adjustment/view/:id",
          hidden: true,
        },
        {
          label: "View Sales Order",
          path: "/transactions/sales-order/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Reports",
      icon: <FaFile />,
      items: [
        {
          label: "Inventory Report",
          path: "/reports/inventory",
          hidden: true,
        },
        {
          label: "Inventory Ledger",
          path: "/reports/inventory-ledger",
        },
        {
          label: "Block Stock",
          path: "/reports/block-stock",
          hidden: true,
        },
        {
          label: "Stock Balance",
          path: "/reports/stock-balance",
        },
        {
          label: "Stock Adjustment",
          path: "/reports/stock-adjustment",
        },
        {
          label: "Inventory Report Result",
          path: "/reports/inventory/result",
          hidden: true,
        },
        {
          label: "Inventory Ledger Result",
          path: "/reports/inventory-ledger/result",
          hidden: true,
        },
        {
          label: "Block Stock Result",
          path: "/reports/block-stock/result",
          hidden: true,
        },
        {
          label: "Stock Adjustment Report Result",
          path: "/reports/stock-adjustment/result",
          hidden: true,
        },
      ],
    },
    {
      menu: "Notifications",
      items: [
        {
          label: "Notification",
          path: "/notifications",
          hidden: true,
        },
      ],
      hidden: true,
    },
  ],
  toko: [
    {
      menu: "Master",
      icon: <FaDatabase />,
      items: [
        {
          label: "Customer",
          path: "/master/customer",
        },
        {
          label: "Add Customer",
          path: "/master/customer/add",
          hidden: true,
        },
        {
          label: "Edit Customer",
          path: "/master/customer/edit/:id",
          hidden: true,
        },
        {
          label: "View Customer",
          path: "/master/customer/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Transactions",
      icon: <FaReceipt />,
      items: [
        {
          label: "Sales Order",
          path: "/transactions/sales-order",
        },
        {
          label: "Invoice",
          path: "/transactions/invoice",
        },
        {
          label: "Delivery Order",
          path: "/transactions/delivery-order",
        },
        {
          label: "Add Sales Order",
          path: "/transactions/sales-order/add",
          hidden: true,
        },
        {
          label: "Add Invoice",
          path: "/transactions/invoice/add",
          hidden: true,
        },
        {
          label: "Edit Sales Order",
          path: "/transactions/sales-order/edit/:id",
          hidden: true,
        },
        {
          label: "Edit Invoice",
          path: "/transactions/invoice/edit/:id",
          hidden: true,
        },
        {
          label: "View Sales Order",
          path: "/transactions/sales-order/view/:id",
          hidden: true,
        },
        {
          label: "View Invoice",
          path: "/transactions/invoice/view/:id",
          hidden: true,
        },
        {
          label: "View Delivery Order",
          path: "/transactions/delivery-order/view/:id",
          hidden: true,
        },
      ],
    },
    {
      menu: "Reports",
      icon: <FaFile />,
      items: [
        {
          label: "Stock Balance",
          path: "/reports/stock-balance",
        },
      ],
    },
    {
      menu: "Notifications",
      items: [
        {
          label: "Notification",
          path: "/notifications",
          hidden: true,
        },
      ],
      hidden: true,
    },
  ],
};
