let cart = [];

function getCart() {
  return cart;
}

function addToCart(item) {
  const existing = cart.find((c) => c.menuId === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      menuId: item.id,
      name: item.name,
      price: item.price,
      qty: 1,
    });
  }
  renderCart();
}

function removeFromCart(menuId) {
  cart = cart.filter((c) => c.menuId !== menuId);
  renderCart();
}

function updateQty(menuId, delta) {
  const entry = cart.find((c) => c.menuId === menuId);
  if (!entry) return;
  entry.qty += delta;
  if (entry.qty <= 0) {
    removeFromCart(menuId);
  } else {
    renderCart();
  }
}

function clearCart() {
  cart = [];
  renderCart();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCart() {
  const listEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const emptyEl = document.getElementById('cart-empty');
  const actionsEl = document.getElementById('cart-actions');

  if (!listEl) return;

  if (cart.length === 0) {
    listEl.innerHTML = '';
    if (emptyEl) emptyEl.hidden = false;
    if (actionsEl) actionsEl.hidden = true;
    if (totalEl) totalEl.textContent = formatCurrency(0);
    updateMobileCartBar();
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (actionsEl) actionsEl.hidden = false;

  listEl.innerHTML = cart
    .map(
      (item) => `
    <div class="cart-row" data-id="${item.menuId}">
      <div class="cart-row-info">
        <span class="cart-row-name">${item.name}</span>
        <span class="cart-row-price">${formatCurrency(item.price)} each</span>
      </div>
      <div class="cart-row-controls">
        <button type="button" class="qty-btn" data-action="decrease" data-id="${item.menuId}" aria-label="Decrease quantity">−</button>
        <span class="cart-qty">${item.qty}</span>
        <button type="button" class="qty-btn" data-action="increase" data-id="${item.menuId}" aria-label="Increase quantity">+</button>
        <span class="cart-line-total">${formatCurrency(item.price * item.qty)}</span>
      </div>
    </div>
  `
    )
    .join('');

  listEl.querySelectorAll('.qty-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const delta = btn.dataset.action === 'increase' ? 1 : -1;
      updateQty(id, delta);
    });
  });

  if (totalEl) totalEl.textContent = formatCurrency(getCartTotal());
  updatePrintBill();
  updateMobileCartBar();
}

function getCartItemCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateMobileCartBar() {
  const bar = document.getElementById('mobile-cart-bar');
  const countEl = document.getElementById('mobile-cart-count');
  const totalEl = document.getElementById('mobile-cart-total');
  if (!bar) return;

  const count = getCartItemCount();
  if (count === 0) {
    bar.hidden = true;
    document.body.classList.remove('has-mobile-cart');
    return;
  }

  bar.hidden = false;
  document.body.classList.add('has-mobile-cart');
  if (countEl) countEl.textContent = count === 1 ? '1 item' : `${count} items`;
  if (totalEl) totalEl.textContent = formatCurrency(getCartTotal());
}

function updatePrintBill() {
  const printItems = document.getElementById('print-items');
  const printTotal = document.getElementById('print-total');
  const printDate = document.getElementById('print-date');

  if (!printItems) return;

  if (cart.length === 0) {
    printItems.innerHTML = '<tr><td colspan="4">No items</td></tr>';
  } else {
    printItems.innerHTML = cart
      .map(
        (item) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>${formatCurrency(item.price)}</td>
        <td>${formatCurrency(item.price * item.qty)}</td>
      </tr>
    `
      )
      .join('');
  }

  if (printTotal) printTotal.textContent = formatCurrency(getCartTotal());
  if (printDate) printDate.textContent = formatDateTime(new Date());
}

function initCart() {
  const clearBtn = document.getElementById('clear-cart-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      if (confirm('Clear all items from the cart?')) {
        clearCart();
      }
    });
  }

  const viewBillBtn = document.getElementById('mobile-view-bill-btn');
  const billPanel = document.getElementById('bill-panel');
  if (viewBillBtn && billPanel) {
    viewBillBtn.addEventListener('click', () => {
      billPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      billPanel.classList.add('bill-panel-highlight');
      setTimeout(() => billPanel.classList.remove('bill-panel-highlight'), 1200);
    });
  }

  renderCart();
}
