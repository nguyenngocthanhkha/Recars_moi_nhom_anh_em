export function matchesPaymentSearch(payment, search) {
  const term = String(search || '').trim().toLowerCase();
  if (!term) return true;
  return `${payment.id || ''} ${payment.bookingId || ''} ${payment.transactionNo || ''}`
    .toLowerCase()
    .includes(term);
}
