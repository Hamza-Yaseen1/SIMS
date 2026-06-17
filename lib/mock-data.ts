export interface Sale {
  id: string
  date: string
  product: string
  quantity: number
  amount: number
}

export interface MetricCard {
  title: string
  value: string | number
  subtitle?: string
  icon: string
  trend?: { value: string; positive: boolean }
  highlight?: "red" | "orange" | "green" | "none"
  link?: { text: string; href: string }
}

export interface ProductItem {
  id: number
  name: string
  category: string
  salePrice: number
  costPrice: number
  stock: number
  image?: string
  description?: string
  manufacturingDate?: string
  expiryDate?: string
}

export const dashboardMetrics = {
  totalProducts: 1247,
  totalStockQuantity: 84592,
  lowStockProducts: 23,
  todaySales: { amount: 12840, items: 42 },
  totalRevenue: { amount: 284500, trend: "+12.5%" },
}

export const recentSales: Sale[] = [
  { id: "S001", date: "2026-06-17", product: "Wireless Mouse", quantity: 5, amount: 149.75 },
  { id: "S002", date: "2026-06-17", product: "USB-C Hub", quantity: 3, amount: 89.97 },
  { id: "S003", date: "2026-06-16", product: "Mechanical Keyboard", quantity: 2, amount: 239.98 },
  { id: "S004", date: "2026-06-16", product: "27\" Monitor", quantity: 1, amount: 349.99 },
  { id: "S005", date: "2026-06-15", product: "Webcam HD", quantity: 4, amount: 199.96 },
]

export const lowStockProducts = [
  { id: "P001", name: "Wireless Mouse", category: "Electronics", currentStock: 3, threshold: 10, price: 29.95 },
  { id: "P002", name: "USB-C Cable 2m", category: "Accessories", currentStock: 5, threshold: 20, price: 12.99 },
  { id: "P003", name: "Laptop Stand", category: "Accessories", currentStock: 2, threshold: 15, price: 49.99 },
  { id: "P004", name: "HDMI Cable 3m", category: "Accessories", currentStock: 8, threshold: 25, price: 9.99 },
  { id: "P005", name: "Bluetooth Speaker", category: "Electronics", currentStock: 4, threshold: 12, price: 79.95 },
  { id: "P006", name: "Monitor Cleaning Kit", category: "Supplies", currentStock: 1, threshold: 10, price: 14.99 },
  { id: "P007", name: "Network Switch 8-Port", category: "Networking", currentStock: 6, threshold: 8, price: 129.99 },
]

export interface RevenueDataPoint {
  month: string
  revenue: number
}

export const revenueData: RevenueDataPoint[] = [
  { month: "Jan", revenue: 210000 },
  { month: "Feb", revenue: 195000 },
  { month: "Mar", revenue: 245000 },
  { month: "Apr", revenue: 232000 },
  { month: "May", revenue: 268000 },
  { month: "Jun", revenue: 284500 },
]

export const categories = ["All", "Medicine", "Supplements", "Cosmetics", "Electronics", "Accessories", "Groceries", "Others"]

export const initialProducts: ProductItem[] = [
  { id: 1, name: "Panadol", category: "Medicine", salePrice: 180, costPrice: 120, stock: 50, description: "Pain relief medication", manufacturingDate: "2025-01-15", expiryDate: "2026-12-15" },
  { id: 2, name: "Vitamin C 500mg", category: "Supplements", salePrice: 350, costPrice: 220, stock: 35, description: "Immune support supplement", manufacturingDate: "2025-06-01", expiryDate: "2027-06-01" },
  { id: 3, name: "Lip Balm", category: "Cosmetics", salePrice: 85, costPrice: 40, stock: 120, description: "Moisturizing lip balm" },
  { id: 4, name: "Omega-3 Fish Oil", category: "Supplements", salePrice: 450, costPrice: 310, stock: 28, description: "Heart health supplement", manufacturingDate: "2025-08-10", expiryDate: "2026-08-20" },
  { id: 5, name: "Moisturizing Cream", category: "Cosmetics", salePrice: 220, costPrice: 140, stock: 45, description: "Daily moisturizer", manufacturingDate: "2025-07-01", expiryDate: "2027-01-15" },
  { id: 6, name: "Ibuprofen 400mg", category: "Medicine", salePrice: 95, costPrice: 55, stock: 8, description: "Anti-inflammatory pain relief", manufacturingDate: "2024-06-15", expiryDate: "2026-06-25" },
  { id: 7, name: "Protein Powder", category: "Supplements", salePrice: 1200, costPrice: 850, stock: 15, description: "Whey protein isolate", manufacturingDate: "2025-09-01", expiryDate: "2026-09-15" },
  { id: 8, name: "Sunscreen SPF 50", category: "Cosmetics", salePrice: 280, costPrice: 180, stock: 60, description: "Broad spectrum sunscreen", manufacturingDate: "2025-09-15", expiryDate: "2027-03-15" },
  { id: 9, name: "Cough Syrup", category: "Medicine", salePrice: 130, costPrice: 80, stock: 12, description: "Chest congestion relief", manufacturingDate: "2025-01-10", expiryDate: "2026-07-10" },
  { id: 10, name: "Multivitamin Tablets", category: "Supplements", salePrice: 520, costPrice: 370, stock: 40, description: "Daily multivitamin", manufacturingDate: "2025-12-01", expiryDate: "2026-12-15" },
  { id: 11, name: "Shampoo 500ml", category: "Cosmetics", salePrice: 340, costPrice: 220, stock: 75, description: "Hair care shampoo" },
  { id: 12, name: "Antiseptic Cream", category: "Medicine", salePrice: 110, costPrice: 65, stock: 3, description: "First aid antiseptic", manufacturingDate: "2025-02-01", expiryDate: "2026-08-01" },
  { id: 13, name: "Collagen Powder", category: "Supplements", salePrice: 890, costPrice: 620, stock: 22, description: "Beauty collagen supplement", manufacturingDate: "2025-10-01", expiryDate: "2026-10-20" },
  { id: 14, name: "Face Wash", category: "Cosmetics", salePrice: 195, costPrice: 120, stock: 55, description: "Gentle face cleanser" },
  { id: 15, name: "Allergy Relief", category: "Medicine", salePrice: 160, costPrice: 100, stock: 7, description: "Antihistamine tablets", manufacturingDate: "2025-01-20", expiryDate: "2026-07-05" },
  { id: 16, name: "Fiber Supplement", category: "Supplements", salePrice: 410, costPrice: 290, stock: 18, description: "Dietary fiber powder", manufacturingDate: "2025-11-01", expiryDate: "2026-11-30" },
  { id: 17, name: "Hand Cream", category: "Cosmetics", salePrice: 150, costPrice: 90, stock: 90, description: "Nourishing hand cream", manufacturingDate: "2025-11-15", expiryDate: "2027-05-15" },
  { id: 18, name: "Digestive Enzymes", category: "Supplements", salePrice: 580, costPrice: 410, stock: 14, description: "Digestive health aid", manufacturingDate: "2025-09-01", expiryDate: "2026-09-01" },
  { id: 19, name: "Pain Relief Spray", category: "Medicine", salePrice: 200, costPrice: 130, stock: 25, description: "Topical pain relief", manufacturingDate: "2024-04-15", expiryDate: "2026-04-01" },
  { id: 20, name: "Eye Drops", category: "Medicine", salePrice: 75, costPrice: 40, stock: 2, description: "Dry eye relief drops", manufacturingDate: "2024-06-01", expiryDate: "2026-06-01" },
]
