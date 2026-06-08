function downloadBillPdf() {
  if (cart.length === 0) {
    alert('Cart is empty. Add items before downloading the bill.');
    return;
  }

  if (typeof window.jspdf === 'undefined') {
    alert('PDF library failed to load. Please check your internet connection.');
    return;
  }

  const config = getConfig();
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const now = new Date();
  let y = 20;

  doc.setFontSize(18);
  doc.text(config.restaurantName || 'Restaurant', 105, y, { align: 'center' });
  y += 8;

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Bill / Invoice', 105, y, { align: 'center' });
  y += 6;
  doc.text(formatDateTime(now), 105, y, { align: 'center' });
  y += 12;

  doc.setTextColor(0);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Item', 14, y);
  doc.text('Qty', 100, y);
  doc.text('Price', 125, y);
  doc.text('Total', 160, y);
  y += 4;
  doc.line(14, y, 196, y);
  y += 8;

  doc.setFont(undefined, 'normal');
  cart.forEach((item) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    const lineTotal = item.price * item.qty;
    doc.text(item.name, 14, y);
    doc.text(String(item.qty), 100, y);
    doc.text('Rs.' + item.price.toFixed(2), 125, y);
    doc.text('Rs.' + lineTotal.toFixed(2), 160, y);
    y += 8;
  });

  y += 4;
  doc.line(14, y, 196, y);
  y += 10;

  doc.setFont(undefined, 'bold');
  doc.setFontSize(13);
  doc.text('Grand Total:', 125, y);
  doc.text('Rs.' + getCartTotal().toFixed(2), 160, y);
  y += 12;

  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Thank you for dining with us!', 105, y, { align: 'center' });

  const filename = `bill-${now.toISOString().slice(0, 10)}-${Date.now()}.pdf`;
  doc.save(filename);
}
