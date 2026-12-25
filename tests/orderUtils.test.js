import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getItemCount,
  getItemPrice,
  getItemProductId,
  getItemTitle,
  getOrderTotal,
  mergeOrders,
} from '../src/constants/orderUtils.js';

describe('orderUtils', () => {
  it('resolves item fields across nested product structures', () => {
    const item = {
      count: 2,
      price: 300,
      product: { _id: 'p1', title: 'Running Shoes' },
    };

    assert.equal(getItemTitle(item), 'Running Shoes');
    assert.equal(getItemProductId(item), 'p1');
    assert.equal(getItemPrice(item), 300);
    assert.equal(getItemCount(item), 2);
  });

  it('calculates fallback order total from cart items when totalOrderPrice is absent', () => {
    const order = {
      cartItems: [
        { price: 150, count: 2 },
        { price: 50, quantity: 3 },
      ],
    };

    assert.equal(getOrderTotal(order), 450);
    assert.equal(getOrderTotal({ totalOrderPrice: 999, ...order }), 999);
  });

  it('deduplicates and sorts cached and API orders newest-first', () => {
    const cached = [
      { _id: 'o2', createdAt: '2026-12-20T10:00:00Z' },
      { _id: 'o3', createdAt: '2026-12-25T10:00:00Z' },
    ];
    const api = [
      { _id: 'o1', createdAt: '2026-12-10T10:00:00Z' },
      { _id: 'o2', createdAt: '2026-12-20T10:00:00Z', fromApi: true },
    ];

    const merged = mergeOrders(cached, api);
    assert.deepEqual(
      merged.map((o) => o._id),
      ['o3', 'o2', 'o1']
    );
    assert.equal(merged.find((o) => o._id === 'o2').fromApi, true);
  });
});
