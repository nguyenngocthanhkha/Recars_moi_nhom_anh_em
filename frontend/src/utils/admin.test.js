import assert from 'node:assert/strict';
import test from 'node:test';
import { recordedRevenue } from './booking.js';
import { matchesPaymentSearch } from './payment.js';

test('recordedRevenue excludes cancelled and expired orders', () => {
  const orders = [
    { status: 'confirmed', depositPaid: true, deposit: 300000, balancePaid: false, remaining: 700000 },
    { status: 'cancelled', depositPaid: true, deposit: 500000, balancePaid: false, remaining: 1000000 },
    { status: 'expired', depositPaid: false, deposit: 0, balancePaid: false, remaining: 0 },
    { status: 'completed', depositPaid: true, deposit: 200000, balancePaid: true, remaining: 800000 },
  ];

  assert.equal(recordedRevenue(orders), 1300000);
});

test('matchesPaymentSearch supports provider transaction number', () => {
  const payment = {
    id: 'payment-1',
    bookingId: 'RC-12345678',
    transactionNo: 'FT260001234',
  };

  assert.equal(matchesPaymentSearch(payment, 'ft260'), true);
  assert.equal(matchesPaymentSearch(payment, 'khong-ton-tai'), false);
  assert.equal(matchesPaymentSearch(payment, ''), true);
});
