const STORAGE_KEYS = {
  MENU: 'menu_items',
  SALES: 'sales_records',
  CONFIG: 'app_config',
  PAYMENT_QR: 'payment_qr_image',
};

const DEFAULT_MENU = [
  { id: '1', name: 'Idly', price: 40, image: 'images/idly.jpg' },
  { id: '2', name: 'Poori', price: 50, image: 'images/poori.jpg' },
  { id: '3', name: 'Pongal', price: 45, image: 'images/pongal.jpg' },
  { id: '4', name: 'Briyani', price: 120, image: 'images/briyani.jpg' },
  { id: '5', name: 'Parotta', price: 60, image: 'images/parotta.jpg' },
];

const DEFAULT_CONFIG = {
  adminPin: '1234',
  restaurantName: 'Restaurant',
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
  localStorage.setItem(key, JSON.stringify(value));
}

function migrateStorage() {
  const config = readJSON(STORAGE_KEYS.CONFIG, null);
  if (!config) return;

  if (config.paymentQrImage && !localStorage.getItem(STORAGE_KEYS.PAYMENT_QR)) {
    try {
      localStorage.setItem(STORAGE_KEYS.PAYMENT_QR, config.paymentQrImage);
    } catch (e) {
      console.warn('Could not migrate payment QR image', e);
    }
  }

  const cleanConfig = {
    adminPin: String(config.adminPin || DEFAULT_CONFIG.adminPin),
    restaurantName: config.restaurantName || DEFAULT_CONFIG.restaurantName,
  };
  writeJSON(STORAGE_KEYS.CONFIG, cleanConfig);
}

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
    writeJSON(STORAGE_KEYS.MENU, DEFAULT_MENU);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SALES)) {
    writeJSON(STORAGE_KEYS.SALES, []);
  }
  if (!localStorage.getItem(STORAGE_KEYS.CONFIG)) {
    writeJSON(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG);
  } else {
    migrateStorage();
  }
}

function getMenuItems() {
  return readJSON(STORAGE_KEYS.MENU, DEFAULT_MENU);
}

function saveMenuItems(items) {
  try {
    writeJSON(STORAGE_KEYS.MENU, items);
  } catch (e) {
    throw new Error('Storage full. Use smaller images or remove old items.');
  }
}

function getSalesRecords() {
  return readJSON(STORAGE_KEYS.SALES, []);
}

function addSalesRecord(record) {
  const records = getSalesRecords();
  records.push(record);
  writeJSON(STORAGE_KEYS.SALES, records);
}

function getConfig() {
  const stored = readJSON(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG);
  return {
    adminPin: String(stored.adminPin || DEFAULT_CONFIG.adminPin),
    restaurantName: stored.restaurantName || DEFAULT_CONFIG.restaurantName,
  };
}

function saveConfig(config) {
  const current = getConfig();
  const updates = { ...current };

  if (config.restaurantName !== undefined) {
    updates.restaurantName = config.restaurantName || DEFAULT_CONFIG.restaurantName;
  }
  if (config.adminPin !== undefined && config.adminPin !== '') {
    updates.adminPin = String(config.adminPin);
  }

  writeJSON(STORAGE_KEYS.CONFIG, updates);
}

function getPaymentQr() {
  try {
    return localStorage.getItem(STORAGE_KEYS.PAYMENT_QR) || '';
  } catch {
    return '';
  }
}

function savePaymentQr(imageData) {
  try {
    if (!imageData) {
      localStorage.removeItem(STORAGE_KEYS.PAYMENT_QR);
    } else {
      localStorage.setItem(STORAGE_KEYS.PAYMENT_QR, imageData);
    }
    return true;
  } catch (e) {
    console.error('Failed to save payment QR', e);
    alert('Could not save QR image. Try a smaller image (under 1 MB).');
    return false;
  }
}

function verifyAdminPin(pin) {
  const entered = String(pin || '').trim();
  const stored = String(getConfig().adminPin || DEFAULT_CONFIG.adminPin).trim();
  return entered.length > 0 && entered === stored;
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function formatCurrency(amount) {
  return '₹' + Number(amount).toFixed(2);
}

function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleString('en-IN');
}
