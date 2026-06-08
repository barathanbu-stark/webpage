const SESSION_KEY = 'adminLoggedIn';

function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === 'true';
}

function setLoggedIn(value) {
  if (value) {
    sessionStorage.setItem(SESSION_KEY, 'true');
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

function showLoginScreen() {
  const loginScreen = document.getElementById('login-screen');
  const adminApp = document.getElementById('admin-app');
  if (!loginScreen || !adminApp) return;

  adminApp.setAttribute('hidden', '');
  adminApp.classList.remove('is-active');
  loginScreen.removeAttribute('hidden');
}

function showAdminApp() {
  const loginScreen = document.getElementById('login-screen');
  const adminApp = document.getElementById('admin-app');
  if (!loginScreen || !adminApp) return;

  adminApp.removeAttribute('hidden');
  adminApp.classList.add('is-active');
  loginScreen.setAttribute('hidden', '');

  try {
    renderMenuTable();
    loadSettingsForm();
    renderSalesReport();
    showSection('section-menu');
  } catch (err) {
    console.error('Admin panel load error:', err);
  }
}

function showSection(id) {
  document.querySelectorAll('.admin-section').forEach((el) => {
    el.hidden = el.id !== id;
  });
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === id);
  });
}

function initLogin() {
  const loginForm = document.getElementById('login-form');
  const logoutBtn = document.getElementById('logout-btn');
  const loginError = document.getElementById('login-error');
  const pinInput = document.getElementById('pin-input');

  if (!loginForm || !logoutBtn) return;

  if (isLoggedIn()) {
    showAdminApp();
  } else {
    showLoginScreen();
  }

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const pin = pinInput ? pinInput.value : '';

    if (verifyAdminPin(pin)) {
      setLoggedIn(true);
      if (loginError) loginError.hidden = true;
      showAdminApp();
    } else {
      if (loginError) loginError.hidden = false;
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
    }
  });

  logoutBtn.addEventListener('click', () => {
    setLoggedIn(false);
    showLoginScreen();
    if (pinInput) pinInput.value = '';
  });
}

let pendingAddImage = null;

function readAndCompressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      reject(new Error('Image is too large. Please use an image under 3 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 600;
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height / width) * maxDim);
            width = maxDim;
          } else {
            width = Math.round((width / height) * maxDim);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Could not load the image.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.readAsDataURL(file);
  });
}

function updateAddImagePreview(imageData) {
  const wrap = document.getElementById('add-image-preview-wrap');
  const preview = document.getElementById('add-image-preview');
  if (!wrap || !preview) return;

  if (imageData) {
    preview.src = imageData;
    wrap.hidden = false;
  } else {
    preview.removeAttribute('src');
    wrap.hidden = true;
  }
}

function bindMenuActions(container) {
  if (!container) return;
  container.querySelectorAll('.edit-btn').forEach((btn) => {
    btn.addEventListener('click', () => openEditModal(btn.dataset.id));
  });
  container.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', () => deleteMenuItem(btn.dataset.id));
  });
}

function renderMenuTable() {
  const tbody = document.getElementById('menu-table-body');
  const cardsEl = document.getElementById('menu-cards');
  const items = getMenuItems();

  if (tbody) {
    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4">No menu items yet.</td></tr>';
    } else {
      tbody.innerHTML = items
        .map(
          (item) => `
        <tr data-id="${item.id}">
          <td><img src="${item.image}" alt="${item.name}" class="table-thumb" onerror="this.src='images/placeholder.svg'"></td>
          <td>${item.name}</td>
          <td>${formatCurrency(item.price)}</td>
          <td class="table-actions">
            <button type="button" class="btn btn-small btn-secondary edit-btn" data-id="${item.id}">Edit</button>
            <button type="button" class="btn btn-small btn-danger delete-btn" data-id="${item.id}">Delete</button>
          </td>
        </tr>
      `
        )
        .join('');
    }
    bindMenuActions(tbody);
  }

  if (cardsEl) {
    if (items.length === 0) {
      cardsEl.innerHTML = '<p class="empty-menu-msg">No menu items yet. Add one above.</p>';
    } else {
      cardsEl.innerHTML = items
        .map(
          (item) => `
        <article class="menu-item-card" data-id="${item.id}">
          <img src="${item.image}" alt="${item.name}" class="menu-item-card-img" onerror="this.src='images/placeholder.svg'">
          <div class="menu-item-card-body">
            <h3>${item.name}</h3>
            <p class="menu-item-card-price">${formatCurrency(item.price)}</p>
            <div class="menu-item-card-actions">
              <button type="button" class="btn btn-small btn-secondary edit-btn" data-id="${item.id}">Edit</button>
              <button type="button" class="btn btn-small btn-danger delete-btn" data-id="${item.id}">Delete</button>
            </div>
          </div>
        </article>
      `
        )
        .join('');
    }
    bindMenuActions(cardsEl);
  }
}

let pendingEditImage = null;

function openEditModal(id) {
  const items = getMenuItems();
  const item = items.find((i) => i.id === id);
  if (!item) return;

  pendingEditImage = null;
  document.getElementById('edit-id').value = item.id;
  document.getElementById('edit-name').value = item.name;
  document.getElementById('edit-price').value = item.price;
  document.getElementById('edit-image-data').value = item.image;
  document.getElementById('edit-image-upload').value = '';

  const preview = document.getElementById('edit-image-preview');
  if (preview) preview.src = item.image;

  const modal = document.getElementById('edit-modal');
  modal.removeAttribute('hidden');
  document.body.classList.add('modal-open');
}

function closeEditModal() {
  const modal = document.getElementById('edit-modal');
  modal.setAttribute('hidden', '');
  document.body.classList.remove('modal-open');
  pendingEditImage = null;
}

function deleteMenuItem(id) {
  const items = getMenuItems();
  const item = items.find((i) => i.id === id);
  if (!item) return;
  if (!confirm(`Delete "${item.name}" from the menu?`)) return;

  saveMenuItems(items.filter((i) => i.id !== id));
  renderMenuTable();
}

function initMenuCrud() {
  const addForm = document.getElementById('add-menu-form');
  const editForm = document.getElementById('edit-menu-form');
  const addImageUpload = document.getElementById('add-image-upload');
  const addImageClear = document.getElementById('add-image-clear');
  const editImageUpload = document.getElementById('edit-image-upload');
  if (!addForm || !editForm) return;

  addImageUpload.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      pendingAddImage = await readAndCompressImage(file);
      updateAddImagePreview(pendingAddImage);
    } catch (err) {
      alert(err.message || 'Could not load image.');
      addImageUpload.value = '';
      pendingAddImage = null;
      updateAddImagePreview(null);
    }
  });

  addImageClear.addEventListener('click', () => {
    pendingAddImage = null;
    addImageUpload.value = '';
    updateAddImagePreview(null);
  });

  editImageUpload.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      pendingEditImage = await readAndCompressImage(file);
      const preview = document.getElementById('edit-image-preview');
      if (preview) preview.src = pendingEditImage;
    } catch (err) {
      alert(err.message || 'Could not load image.');
      editImageUpload.value = '';
      pendingEditImage = null;
    }
  });

  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('add-name').value.trim();
    const price = parseFloat(document.getElementById('add-price').value);

    if (!name || isNaN(price) || price < 0) {
      alert('Please enter a valid name and price.');
      return;
    }

    const items = getMenuItems();
    items.push({
      id: generateId(),
      name,
      price,
      image: pendingAddImage || 'images/placeholder.svg',
    });

    try {
      saveMenuItems(items);
    } catch (err) {
      alert('Could not save item. Try a smaller photo.');
      return;
    }

    addForm.reset();
    pendingAddImage = null;
    updateAddImagePreview(null);
    renderMenuTable();
  });

  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const name = document.getElementById('edit-name').value.trim();
    const price = parseFloat(document.getElementById('edit-price').value);
    const currentImage = document.getElementById('edit-image-data').value;
    const image = pendingEditImage || currentImage;

    if (!name || isNaN(price) || price < 0) {
      alert('Please enter a valid name and price.');
      return;
    }

    const items = getMenuItems();
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return;

    items[index] = { id, name, price, image: image || 'images/placeholder.svg' };

    try {
      saveMenuItems(items);
    } catch (err) {
      alert('Could not save item. Try a smaller photo.');
      return;
    }

    closeEditModal();
    renderMenuTable();
  });

  document.getElementById('cancel-edit-btn').addEventListener('click', closeEditModal);
  document.getElementById('edit-modal').addEventListener('click', (e) => {
    if (e.target.id === 'edit-modal') closeEditModal();
  });
}

function updateQrPreview(imageData) {
  const preview = document.getElementById('qr-preview');
  const placeholder = document.getElementById('qr-preview-placeholder');
  const statusEl = document.getElementById('qr-upload-status');
  if (!preview) return;

  if (imageData) {
    preview.src = imageData;
    preview.hidden = false;
    if (placeholder) placeholder.hidden = true;
    if (statusEl) {
      statusEl.textContent = 'Payment QR is saved and ready to use.';
      statusEl.className = 'qr-upload-status success';
    }
  } else {
    preview.hidden = true;
    preview.removeAttribute('src');
    if (placeholder) placeholder.hidden = false;
    if (statusEl) {
      statusEl.textContent = 'No payment QR uploaded yet.';
      statusEl.className = 'qr-upload-status';
    }
  }
}

function loadSettingsForm() {
  const config = getConfig();
  const pinField = document.getElementById('settings-pin');
  const nameField = document.getElementById('settings-restaurant');
  const qrUpload = document.getElementById('settings-qr-upload');

  if (pinField) pinField.value = '';
  if (nameField) nameField.value = config.restaurantName;
  if (qrUpload) qrUpload.value = '';
  updateQrPreview(getPaymentQr() || null);
}

function initSettings() {
  const form = document.getElementById('settings-form');
  const qrUpload = document.getElementById('settings-qr-upload');
  const removeQrBtn = document.getElementById('remove-qr-btn');
  if (!form || !qrUpload) return;

  qrUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file from your gallery.');
      qrUpload.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      alert('Image is too large. Please use an image under 1.5 MB.');
      qrUpload.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const imageData = ev.target.result;
      if (savePaymentQr(imageData)) {
        updateQrPreview(imageData);
      }
    };
    reader.onerror = () => {
      alert('Could not read the image file. Please try again.');
    };
    reader.readAsDataURL(file);
  });

  if (removeQrBtn) {
    removeQrBtn.addEventListener('click', () => {
      if (!confirm('Remove the payment QR image?')) return;
      savePaymentQr('');
      qrUpload.value = '';
      updateQrPreview(null);
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const newPin = document.getElementById('settings-pin').value.trim();
    const restaurantName = document.getElementById('settings-restaurant').value.trim();

    const updates = {
      restaurantName: restaurantName || 'Restaurant',
    };
    if (newPin) {
      updates.adminPin = newPin;
    }

    saveConfig(updates);
    alert('Settings saved.');
    document.getElementById('settings-pin').value = '';
    loadSettingsForm();
  });
}

function getSalesForMonth(year, month) {
  const records = getSalesRecords();
  return records.filter((r) => {
    const d = new Date(r.timestamp);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

function buildSalesSummary(records) {
  const itemCounts = {};
  let totalRevenue = 0;

  records.forEach((record) => {
    totalRevenue += record.total;
    record.items.forEach((item) => {
      if (!itemCounts[item.name]) {
        itemCounts[item.name] = { qty: 0, revenue: 0 };
      }
      itemCounts[item.name].qty += item.qty;
      itemCounts[item.name].revenue += item.price * item.qty;
    });
  });

  return {
    orderCount: records.length,
    totalRevenue,
    itemCounts,
  };
}

function renderSalesReport() {
  const monthInput = document.getElementById('report-month');
  if (!monthInput) return;

  if (!monthInput.value) {
    const now = new Date();
    monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  const [year, month] = monthInput.value.split('-').map(Number);
  const records = getSalesForMonth(year, month - 1);
  const summary = buildSalesSummary(records);

  const ordersEl = document.getElementById('report-orders');
  const revenueEl = document.getElementById('report-revenue');
  if (ordersEl) ordersEl.textContent = summary.orderCount;
  if (revenueEl) revenueEl.textContent = formatCurrency(summary.totalRevenue);

  const tbody = document.getElementById('report-items-body');
  if (!tbody) return;

  const entries = Object.entries(summary.itemCounts).sort((a, b) => b[1].qty - a[1].qty);

  if (entries.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3">No sales for this month.</td></tr>';
  } else {
    tbody.innerHTML = entries
      .map(
        ([name, data]) => `
      <tr>
        <td>${name}</td>
        <td>${data.qty}</td>
        <td>${formatCurrency(data.revenue)}</td>
      </tr>
    `
      )
      .join('');
  }
}

function exportSalesCsv() {
  const monthInput = document.getElementById('report-month');
  const [year, month] = monthInput.value.split('-').map(Number);
  const records = getSalesForMonth(year, month - 1);

  if (records.length === 0) {
    alert('No sales to export for this month.');
    return;
  }

  const lines = ['Date,Item,Quantity,Price,Line Total,Order Total'];
  records.forEach((record) => {
    record.items.forEach((item) => {
      lines.push(
        `${record.date},${item.name},${item.qty},${item.price},${item.price * item.qty},${record.total}`
      );
    });
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sales-${monthInput.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function initSalesReport() {
  const monthInput = document.getElementById('report-month');
  if (!monthInput) return;

  monthInput.addEventListener('change', renderSalesReport);
  document.getElementById('refresh-report-btn').addEventListener('click', renderSalesReport);
  document.getElementById('export-csv-btn').addEventListener('click', exportSalesCsv);
}

function initTabs() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => showSection(btn.dataset.tab));
  });
}

function initAdmin() {
  initStorage();
  initLogin();
  initMenuCrud();
  initSettings();
  initSalesReport();
  initTabs();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAdmin);
} else {
  initAdmin();
}
