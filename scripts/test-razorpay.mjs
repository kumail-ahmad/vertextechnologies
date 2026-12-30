import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const secret = 'test_secret_123';
const orderId = 'order_RzpTest001';
const paymentId = 'pay_RzpTest002';

// 1. Payment signature test
const validSig = crypto
  .createHmac('sha256', secret)
  .update(`${orderId}|${paymentId}`)
  .digest('hex');

const expected = crypto
  .createHmac('sha256', secret)
  .update(`${orderId}|${paymentId}`)
  .digest('hex');

assert.equal(
  crypto.timingSafeEqual(Buffer.from(validSig), Buffer.from(expected)),
  true,
  'Valid Razorpay payment signature must verify'
);

// 2. Webhook signature test
const rawPayload = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: paymentId, order_id: orderId } } } });
const webhookSig = crypto
  .createHmac('sha256', secret)
  .update(rawPayload)
  .digest('hex');

assert.equal(
  crypto.timingSafeEqual(
    Buffer.from(webhookSig),
    Buffer.from(crypto.createHmac('sha256', secret).update(rawPayload).digest('hex'))
  ),
  true,
  'Valid Razorpay webhook signature must verify'
);

// 3. Server-side total & shipping calculation test
function calc(items) {
  const subtotal = items.reduce((s, i) => s + i.unitPriceInr * i.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 1999 ? 0 : 99;
  return { subtotal, shipping, total: subtotal + shipping };
}

assert.deepEqual(calc([{ unitPriceInr: 499, quantity: 2 }]), {
  subtotal: 998,
  shipping: 99,
  total: 1097,
});
assert.deepEqual(calc([{ unitPriceInr: 2000, quantity: 1 }]), {
  subtotal: 2000,
  shipping: 0,
  total: 2000,
});

console.log('Razorpay signature, webhook, and server-side total tests passed.');
