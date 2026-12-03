// Sample data matching the backend's Product and Category models.
// Used until the Django REST API is ready (VITE_USE_MOCK=true).

export const sampleCategories = [
  { category_id: 1, category_name: "ONTs & routers" },
  { category_id: 2, category_name: "Fiber cable" },
  { category_id: 3, category_name: "Passive & connectors" },
  { category_id: 4, category_name: "CCTV" },
  { category_id: 5, category_name: "Core network" },
  { category_id: 6, category_name: "Tools & consumables" },
];

const p = (product_id, product_name, product_description, product_category, product_quantity, buy, sell, whole, product_supplier) => ({
  product_id,
  product_name,
  product_image: null,
  product_description,
  product_quantity,
  product_category,
  product_selling_price: sell,
  product_purchase_price: buy,
  product_wholesale_price: whole,
  product_supplier,
});

const ARDENT = "Ardent Network Inc.";
const CVS = "CVS Trading";

export const sampleProducts = [
  p(1, "Huawei EG8145V5", "GPON ONT, 4 GE ports, dual-band Wi-Fi", 1, 38, 1650, 2500, 2100, ARDENT),
  p(2, "ZTE F670L", "GPON ONT, 4 GE ports, Wi-Fi 5", 1, 22, 1480, 2300, 1950, CVS),
  p(3, "TP-Link Archer AX23", "AX1800 dual-band Wi-Fi 6 router", 1, 15, 2350, 3290, 2900, CVS),
  p(4, "Tapo C246D", "Dual-lens outdoor pan/tilt Wi-Fi camera", 4, 3, 3080, 4200, 3700, ARDENT),
  p(5, "1-core FTTH drop cable", "Flat drop, 1 km reel", 2, 2, 2900, 4500, 3800, ARDENT),
  p(6, "24-core ADSS cable", "Aerial trunk, 2 km reel", 2, 1, 38500, 52000, 46000, CVS),
  p(7, "16-port NAP box", "With 1:16 PLC splitter, pole mount", 3, 14, 1350, 2000, 1750, ARDENT),
  p(8, "8-port NAP box", "With 1:8 PLC splitter, pole mount", 3, 4, 890, 1350, 1150, ARDENT),
  p(9, "SC/APC fast connector", "Field-installable, per piece", 3, 45, 18, 35, 28, CVS),
  p(10, "SC/APC patch cord, 3 m", "Simplex single-mode", 3, 62, 45, 90, 70, CVS),
  p(11, "MikroTik CCR2116", "12×GbE, 4×SFP+ core router", 5, 2, 58000, 72000, 66000, ARDENT),
  p(12, "10G SFP+ LR module", "1310 nm, 10 km, LC duplex", 5, 6, 850, 1400, 1150, CVS),
  p(13, "Splice sleeves, 60 mm", "Pack of 100", 6, 18, 120, 220, 180, CVS),
];
