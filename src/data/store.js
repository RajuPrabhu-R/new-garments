import { PRODUCTS } from './products';

const KEYS = {
  products: 'rsv_store_products_v4',
  orders: 'rsv_store_orders_v4',
  customers: 'rsv_store_customers_v4',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function getDefaultProducts() {
  return PRODUCTS.map((p) => ({ ...p }));
}

export const INITIAL_ORDERS = [
  {
    id: 'RSV-10482',
    date: '2026-12-26',
    customerName: 'Arjun Mehta',
    customerEmail: 'arjun.mehta@example.com',
    status: 'Processing',
    items: [
      {
        productId: 'owners-club-hoodie-white',
        name: 'Owners Club Hoodie',
        size: 'L',
        color: 'Flat White',
        qty: 1,
        priceUSD: 80,
      },
    ],
    totalUSD: 80,
    shippingAddress: '14 Bandra West, Mumbai 400050',
  },
  {
    id: 'RSV-10481',
    date: '2026-12-25',
    customerName: 'Oliver Bennett',
    customerEmail: 'oliver.b@example.co.uk',
    status: 'Shipped',
    items: [
      {
        productId: 'mh-worker-jacket',
        name: 'MH Worker Jacket',
        size: 'L',
        color: 'Vintage Grey',
        qty: 1,
        priceUSD: 485,
      },
    ],
    totalUSD: 485,
    shippingAddress: '22 Redchurch St, London E2 7DP',
  },
  {
    id: 'RSV-10479',
    date: '2026-12-23',
    customerName: 'Rohan Kapoor',
    customerEmail: 'rohan.kapoor@example.com',
    status: 'Delivered',
    items: [
      {
        productId: 'boxy-bomber-jacket',
        name: 'Boxy Bomber Jacket',
        size: 'M',
        color: 'Jet Black',
        qty: 1,
        priceUSD: 364,
      },
      {
        productId: 'apex-low-sneaker',
        name: 'Apex Low Sneaker',
        size: 'L',
        color: 'Jet Black / Cream',
        qty: 1,
        priceUSD: 153,
      },
    ],
    totalUSD: 517,
    shippingAddress: '8 Defence Colony, New Delhi 110024',
  },
];

export const INITIAL_CUSTOMERS = [
  {
    id: 'cus-01',
    name: 'Rohan Kapoor',
    email: 'rohan.kapoor@example.com',
    tier: 'Gold',
    points: 3420,
    ordersCount: 6,
    totalSpentUSD: 1840,
    joined: '2025-11-04',
  },
  {
    id: 'cus-02',
    name: 'Oliver Bennett',
    email: 'oliver.b@example.co.uk',
    tier: 'Silver',
    points: 1680,
    ordersCount: 4,
    totalSpentUSD: 1125,
    joined: '2026-02-18',
  },
  {
    id: 'cus-03',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@example.com',
    tier: 'Member',
    points: 460,
    ordersCount: 1,
    totalSpentUSD: 80,
    joined: '2026-12-26',
  },
];

export function loadProducts() {
  const saved = readJSON(KEYS.products, null);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  const seeded = getDefaultProducts();
  writeJSON(KEYS.products, seeded);
  return seeded;
}

export function saveProducts(products) {
  writeJSON(KEYS.products, products);
}

export function loadOrders() {
  const saved = readJSON(KEYS.orders, null);
  if (Array.isArray(saved)) return saved;
  writeJSON(KEYS.orders, INITIAL_ORDERS);
  return INITIAL_ORDERS;
}

export function saveOrders(orders) {
  writeJSON(KEYS.orders, orders);
}

export function loadCustomers() {
  const saved = readJSON(KEYS.customers, null);
  if (Array.isArray(saved)) return saved;
  writeJSON(KEYS.customers, INITIAL_CUSTOMERS);
  return INITIAL_CUSTOMERS;
}

export function saveCustomers(customers) {
  writeJSON(KEYS.customers, customers);
}
