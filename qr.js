function renderPaymentQr(container, qrImageData) {
  container.innerHTML = '';
  if (!qrImageData) {
    container.innerHTML = '<p class="error-text">No payment QR uploaded. Ask admin to upload one in Settings.</p>';
    return;
  }
  const img = document.createElement('img');
  img.src = qrImageData;
  img.alt = 'Payment QR Code';
  img.className = 'payment-qr-img';
  img.onerror = () => {
    container.innerHTML = '<p class="error-text">Payment QR image could not be loaded. Re-upload in Admin.</p>';
  };
  container.appendChild(img);
}

function openPaymentModal(total) {
  const qrImage = getPaymentQr();
  const modal = document.getElementById('payment-modal');
  const qrContainer = document.getElementById('qr-code');
  const summaryEl = document.getElementById('payment-summary');
  const qrWarning = document.getElementById('qr-warning');

  if (!modal || !qrContainer) return;

  if (!qrImage) {
    if (qrWarning) qrWarning.hidden = false;
    qrContainer.innerHTML = '<p class="error-text">Payment QR not configured. Upload one in Admin → Settings.</p>';
  } else {
    if (qrWarning) qrWarning.hidden = true;
    renderPaymentQr(qrContainer, qrImage);
  }

  if (summaryEl) {
    summaryEl.innerHTML = cart
      .map((item) => `<div>${item.name} × ${item.qty} — ${formatCurrency(item.price * item.qty)}</div>`)
      .join('');
  }

  const totalEl = document.getElementById('payment-total');
  if (totalEl) totalEl.textContent = formatCurrency(total);

  modal.removeAttribute('hidden');
  document.body.classList.add('modal-open');
}

function closePaymentModal() {
  const modal = document.getElementById('payment-modal');
  if (modal) modal.setAttribute('hidden', '');
  document.body.classList.remove('modal-open');
}
