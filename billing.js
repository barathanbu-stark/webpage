function recordSale() {
  if (cart.length === 0) return;

  const now = new Date();
  const record = {
    id: generateId(),
    date: now.toISOString().slice(0, 10),
    items: cart.map((item) => ({
      menuId: item.menuId,
      name: item.name,
      qty: item.qty,
      price: item.price,
    })),
    total: getCartTotal(),
    timestamp: now.getTime(),
  };

  addSalesRecord(record);
  clearCart();
  closePaymentModal();
}

function initBilling() {
  const printBtn = document.getElementById('print-bill-btn');
  const pdfBtn = document.getElementById('download-pdf-btn');
  const payBtn = document.getElementById('pay-now-btn');
  const completeBtn = document.getElementById('payment-complete-btn');
  const closeBtn = document.getElementById('close-modal-btn');
  const modal = document.getElementById('payment-modal');

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('Cart is empty. Add items before printing.');
        return;
      }
      updatePrintBill();
      window.print();
    });
  }

  if (pdfBtn) {
    pdfBtn.addEventListener('click', downloadBillPdf);
  }

  if (payBtn) {
    payBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('Cart is empty. Add items before paying.');
        return;
      }
      if (!getPaymentQr()) {
        alert('Payment QR is not uploaded yet. Please upload it in Admin → Settings.');
        return;
      }
      openPaymentModal(getCartTotal());
    });
  }

  if (completeBtn) {
    completeBtn.addEventListener('click', () => {
      recordSale();
      alert('Payment recorded. Thank you!');
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closePaymentModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePaymentModal();
    });
  }
}
