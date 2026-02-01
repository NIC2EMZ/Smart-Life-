// ============================================================
// db.js — DATABASE LAYER (localStorage-based, works offline)
// Simulates a full backend: products, orders, stats
// ============================================================

const DB_VERSION = 1;
const DB_KEY_PRODUCTS = 'smartlife_products';
const DB_KEY_ORDERS   = 'smartlife_orders';
const DB_KEY_STATS    = 'smartlife_stats';

// ─── SEED DATA ────────────────────────────────────────────
const PRODUCTS_SEED = [
  {
    id: 1,
    brand: "Kan Wonder",
    name: "Ice Crusher KE-2268",
    desc: "Mixeur acier inoxydable avec broyeur à glace intégré. 5 vitesses pour une préparation parfaite.",
    price: 8500,
    badge: "Nouveau",
    badgeType: "red",
    specs: ["Acier Inoxydable","5 Vitesses","Broyeur Glace"],
    category: "mixeur",
    stock: 15,
    image: null  // filled dynamically
  },
  {
    id: 2,
    brand: "Silver Crest",
    name: "Blender & Grinder SC-9980",
    desc: "Extracteur de santé avec 8 lames. Puissant moteur pour mélanger fruits, légumes et graines.",
    price: 15000,
    badge: "Best Seller",
    badgeType: "gold",
    specs: ["8 Lames","1000W","4.0L","Allemand"],
    category: "mixeur",
    stock: 10,
    image: null
  },
  {
    id: 3,
    brand: "Silver Crest",
    name: "Blender SC-9009",
    desc: "Blender avec jar supplémentaire. Garantie 12+1 mois et remplacement 100 jours.",
    price: 14500,
    badge: null,
    badgeType: null,
    specs: ["Extra Jar","12+1 Mois","Allemand"],
    category: "mixeur",
    stock: 8,
    image: null
  },
  {
    id: 4,
    brand: "Silver Crest",
    name: "Multifunction SC-1589",
    desc: "Blender multifonction 4500W. Idéal pour le lait de soya, les soupes et les jus maison.",
    price: 22000,
    badge: "Pro",
    badgeType: "red",
    specs: ["4500W","15 Vitesses","Allemand"],
    category: "mixeur",
    stock: 6,
    image: null
  },
  {
    id: 5,
    brand: "Silver Crest",
    name: "Multi-Purpose Juicer SC-5542",
    desc: "Juiceur 3 en 1 avec 9500W. Extracteur, mixeur et broyeur en un seul appareil premium.",
    price: 28000,
    badge: "3 en 1",
    badgeType: "gold",
    specs: ["9500W","3 en 1","4.0L","Acier"],
    category: "extracteur",
    stock: 5,
    image: null
  },
  {
    id: 6,
    brand: "Silver Crest",
    name: "Juicer Extractor HG-J05",
    desc: "Extracteur de jus 1500W avec orifice extra-large. Design sécurisé, nettoyage facile.",
    price: 11000,
    badge: "#1 Vente",
    badgeType: "red",
    specs: ["1500W","2 Vitesses","Sans BPA"],
    category: "extracteur",
    stock: 12,
    image: null
  },
  {
    id: 7,
    brand: "Silver Crest",
    name: "Blender Pro Acier Inoxydable",
    desc: "Version premium en acier inoxydable avec contrôle multi-vitesses et fonction pulse.",
    price: 19500,
    badge: null,
    badgeType: null,
    specs: ["Acier Inoxydable","Pulse","Multi-Vitesses"],
    category: "mixeur",
    stock: 7,
    image: null
  },
  {
    id: 8,
    brand: "Shrap",
    name: "Electric Heat Kettle 3.0L",
    desc: "Chauffe-eau électrique 3 litres. Base pivotante 360°, sans BPA, design élégant rouge.",
    price: 11500,
    badge: "Chaud",
    badgeType: "red",
    specs: ["3.0 Litres","360° Pivot","Sans BPA"],
    category: "chauffe-eau",
    stock: 20,
    image: null
  }
];

// ─── INIT ─────────────────────────────────────────────────
function dbInit() {
  if (!localStorage.getItem(DB_KEY_PRODUCTS)) {
    localStorage.setItem(DB_KEY_PRODUCTS, JSON.stringify(PRODUCTS_SEED));
  }
  if (!localStorage.getItem(DB_KEY_ORDERS)) {
    localStorage.setItem(DB_KEY_ORDERS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEY_STATS)) {
    localStorage.setItem(DB_KEY_STATS, JSON.stringify({ totalOrders: 0, totalRevenue: 0, totalItems: 0 }));
  }
}

// ─── PRODUCTS API ─────────────────────────────────────────
function getProducts(category = null) {
  const products = JSON.parse(localStorage.getItem(DB_KEY_PRODUCTS));
  if (category && category !== 'tous') return products.filter(p => p.category === category);
  return products;
}

function getProductById(id) {
  const products = JSON.parse(localStorage.getItem(DB_KEY_PRODUCTS));
  return products.find(p => p.id === parseInt(id)) || null;
}

function updateProductStock(id, qty) {
  const products = JSON.parse(localStorage.getItem(DB_KEY_PRODUCTS));
  const idx = products.findIndex(p => p.id === parseInt(id));
  if (idx !== -1) {
    products[idx].stock = Math.max(0, products[idx].stock - qty);
    localStorage.setItem(DB_KEY_PRODUCTS, JSON.stringify(products));
    return products[idx];
  }
  return null;
}

// ─── ORDERS API ───────────────────────────────────────────
function createOrder(customerName, customerPhone, items) {
  // Validate
  if (!customerName || !customerPhone || !items || items.length === 0) {
    return { success: false, error: "Données manquantes." };
  }

  const orders = JSON.parse(localStorage.getItem(DB_KEY_ORDERS));
  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product) return { success: false, error: `Produit #${item.productId} introuvable.` };
    if (product.stock < item.quantity) return { success: false, error: `${product.name} — stock insuffisant (${product.stock} disponible).` };
    
    const subtotal = product.price * item.quantity;
    total += subtotal;
    orderItems.push({
      productId: product.id,
      productName: product.name,
      brand: product.brand,
      quantity: item.quantity,
      unitPrice: product.price,
      subtotal: subtotal
    });
  }

  const order = {
    id: "CMD-" + String(orders.length + 1).padStart(4, '0'),
    createdAt: new Date().toISOString(),
    customer: { name: customerName, phone: customerPhone },
    items: orderItems,
    total: total,
    status: "en_attente",  // en_attente → confirmée → expédié → livré
    notes: ""
  };

  // Deduct stock
  for (const item of items) {
    updateProductStock(item.productId, item.quantity);
  }

  orders.push(order);
  localStorage.setItem(DB_KEY_ORDERS, JSON.stringify(orders));

  // Update stats
  const stats = JSON.parse(localStorage.getItem(DB_KEY_STATS));
  stats.totalOrders += 1;
  stats.totalRevenue += total;
  stats.totalItems += items.reduce((s, i) => s + i.quantity, 0);
  localStorage.setItem(DB_KEY_STATS, JSON.stringify(stats));

  return { success: true, order: order };
}

function getOrders(statusFilter = null) {
  const orders = JSON.parse(localStorage.getItem(DB_KEY_ORDERS));
  if (statusFilter) return orders.filter(o => o.status === statusFilter);
  return orders;
}

function updateOrderStatus(orderId, newStatus) {
  const orders = JSON.parse(localStorage.getItem(DB_KEY_ORDERS));
  const idx = orders.findIndex(o => o.id === orderId);
  if (idx !== -1) {
    orders[idx].status = newStatus;
    localStorage.setItem(DB_KEY_ORDERS, JSON.stringify(orders));
    return orders[idx];
  }
  return null;
}

// ─── STATS ────────────────────────────────────────────────
function getStats() {
  const stats = JSON.parse(localStorage.getItem(DB_KEY_STATS));
  const orders = JSON.parse(localStorage.getItem(DB_KEY_ORDERS));
  return {
    ...stats,
    ordersByStatus: {
      en_attente: orders.filter(o => o.status === 'en_attente').length,
      confirmée:  orders.filter(o => o.status === 'confirmée').length,
      expédié:    orders.filter(o => o.status === 'expédié').length,
      livré:      orders.filter(o => o.status === 'livré').length
    },
    recentOrders: orders.slice(-5).reverse()
  };
}

// ─── WHATSAPP SHARE ───────────────────────────────────────
function generateWhatsAppLink(order) {
  const lines = order.items.map(i => `• ${i.productName} x${i.quantity} — ${i.subtotal.toLocaleString()} FCFA`);
  const msg = [
    `Bonjour Smart Life,`,
    `Je voudrais confirmer ma commande ${order.id} :`,
    ...lines,
    `Total : ${order.total.toLocaleString()} FCFA`,
    `Nom : ${order.customer.name}`,
    `Tel : ${order.customer.phone}`,
    `Merci !`
  ].join('\n');
  return `https://wa.me/22896378694?text=${encodeURIComponent(msg)}`;
}
