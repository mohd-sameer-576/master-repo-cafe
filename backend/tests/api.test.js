import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-key-min-32-chars-12345';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-min-32-chars-12345';

const { connectDatabase, disconnectDatabase } = await import('../config/database.js');
const { default: app } = await import('../app.js');
const { default: User } = await import('../models/User.js');
const { default: InventoryItem } = await import('../models/InventoryItem.js');

let mongod;

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDatabase(mongod.getUri());
});

test.after(async () => {
  await disconnectDatabase();
  if (mongod) await mongod.stop();
});

test('Authentication, RBAC, POS Order Billing, Inventory Deduction, and QR Ordering', async () => {
  // 1. Seed owner & cashier
  const ownerHash = await bcrypt.hash('Owner@12345', 10);
  const cashierHash = await bcrypt.hash('Cashier@12345', 10);

  await User.create({
    businessId: 'biz-1',
    name: 'Owner One',
    email: 'owner@biz1.test',
    passwordHash: ownerHash,
    role: 'owner',
  });

  await User.create({
    businessId: 'biz-1',
    name: 'Cashier One',
    email: 'cashier@biz1.test',
    passwordHash: cashierHash,
    role: 'cashier',
  });

  // Other business user for isolation test
  await User.create({
    businessId: 'biz-2',
    name: 'Owner Two',
    email: 'owner@biz2.test',
    passwordHash: ownerHash,
    role: 'owner',
  });

  // 2. Unauthenticated request must fail with 401
  const unauthRes = await request(app).get('/api/products');
  assert.equal(unauthRes.status, 401);

  // 3. Login as Owner 1 using agent to persist HttpOnly cookies
  const ownerAgent = request.agent(app);
  const loginRes = await ownerAgent
    .post('/api/auth/login')
    .send({ email: 'owner@biz1.test', password: 'Owner@12345' });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.body.user.email, 'owner@biz1.test');

  // 4. Refresh token rotation works
  const refreshRes = await ownerAgent.post('/api/auth/refresh');
  assert.equal(refreshRes.status, 200);

  // 5. Cashier cannot access owner-only staff deletion or role permissions
  const cashierAgent = request.agent(app);
  await cashierAgent
    .post('/api/auth/login')
    .send({ email: 'cashier@biz1.test', password: 'Cashier@12345' });
  const permRes = await cashierAgent.get('/api/staff/roles/permissions');
  assert.equal(permRes.status, 403);

  // 6. Create inventory item, category, product with recipe, and table
  const invRes = await ownerAgent.post('/api/inventory').send({
    name: 'Coffee Beans',
    unit: 'kg',
    currentStock: 10,
    minStockAlert: 2,
    costPerUnit: 500,
  });
  assert.equal(invRes.status, 201);
  const invId = invRes.body.item._id;

  const catRes = await ownerAgent.post('/api/products/categories').send({ name: 'Coffee' });
  assert.equal(catRes.status, 201);
  const catId = catRes.body.category._id;

  const prodRes = await ownerAgent.post('/api/products').send({
    name: 'Latte',
    categoryId: catId,
    price: 150,
    taxRate: 10,
    recipeIngredients: [{ inventoryItemId: invId, quantity: 0.5 }],
  });
  assert.equal(prodRes.status, 201);
  const prodId = prodRes.body.product._id;

  const tableRes = await ownerAgent.post('/api/tables').send({
    tableNumber: 'T1',
    floor: 'Main',
    capacity: 4,
  });
  assert.equal(tableRes.status, 201);
  const qrToken = tableRes.body.table.qrToken;

  // 7. Create POS order with idempotency key & verify billing + inventory deduction
  const clientOrderUuid = 'uuid-test-001';
  const orderRes = await ownerAgent.post('/api/orders').send({
    clientOrderUuid,
    orderType: 'dine-in',
    items: [{ productId: prodId, quantity: 2 }],
    payments: [{ method: 'cash', amount: 330 }],
  });
  assert.equal(orderRes.status, 201);
  assert.equal(orderRes.body.order.subtotal, 300);
  assert.equal(orderRes.body.order.taxAmount, 30);
  assert.equal(orderRes.body.order.grandTotal, 330);
  assert.equal(orderRes.body.order.paymentStatus, 'paid');

  // Duplicate offline order UUID must return existing order without creating a second one
  const dupRes = await ownerAgent.post('/api/orders').send({
    clientOrderUuid,
    orderType: 'dine-in',
    items: [{ productId: prodId, quantity: 2 }],
  });
  assert.equal(dupRes.status, 200);
  assert.equal(dupRes.body.duplicate, true);

  // Inventory should have deducted 2 * 0.5 = 1 kg (10 -> 9)
  const updatedInv = await InventoryItem.findById(invId).lean();
  assert.equal(updatedInv.currentStock, 9);

  // 8. Multi-tenant data isolation: Owner 2 cannot see Owner 1's products
  const owner2Agent = request.agent(app);
  await owner2Agent
    .post('/api/auth/login')
    .send({ email: 'owner@biz2.test', password: 'Owner@12345' });
  const biz2Products = await owner2Agent.get('/api/products');
  assert.equal(biz2Products.status, 200);
  assert.equal(biz2Products.body.products.length, 0);

  // 9. Public QR ordering via secure qrToken + 20-minute session enforcement
  const qrMenuRes = await request(app).get(`/api/qr-ordering/menu/${qrToken}`);
  assert.equal(qrMenuRes.status, 200);
  assert.equal(qrMenuRes.body.table.tableNumber, 'T1');
  assert.equal(qrMenuRes.body.products.length, 1);
  assert.ok(qrMenuRes.body.qrSessionToken);

  // Missing qrSessionToken must be rejected with 403
  const missingSessionRes = await request(app)
    .post(`/api/qr-ordering/order/${qrToken}`)
    .send({ items: [{ productId: prodId, quantity: 1 }], customerName: 'Guest' });
  assert.equal(missingSessionRes.status, 403);

  const qrOrderRes = await request(app)
    .post(`/api/qr-ordering/order/${qrToken}`)
    .send({
      items: [{ productId: prodId, quantity: 1 }],
      customerName: 'Guest',
      qrSessionToken: qrMenuRes.body.qrSessionToken,
    });
  assert.equal(qrOrderRes.status, 201);
  assert.equal(qrOrderRes.body.order.tableNumber, 'T1');
  assert.match(qrOrderRes.body.order.orderNumber, /^DI-/);

  // Invalid QR token must fail cleanly
  const badQrRes = await request(app).get('/api/qr-ordering/menu/invalid-token-123');
  assert.equal(badQrRes.status, 404);

  // 10. Held order lifecycle: create held -> resume & confirm -> delete another held order
  const held1Res = await ownerAgent.post('/api/orders').send({
    orderType: 'takeaway',
    status: 'held',
    items: [{ productId: prodId, quantity: 1 }],
  });
  assert.equal(held1Res.status, 201);
  assert.equal(held1Res.body.order.status, 'held');

  const resumedRes = await ownerAgent.put(`/api/orders/${held1Res.body.order._id}`).send({
    orderType: 'takeaway',
    status: 'confirmed',
    items: [{ productId: prodId, quantity: 2 }],
    payments: [{ method: 'cash', amount: 330 }],
  });
  assert.equal(resumedRes.status, 200);
  assert.equal(resumedRes.body.order.status, 'confirmed');
  assert.equal(resumedRes.body.order.grandTotal, 330);

  const held2Res = await ownerAgent.post('/api/orders').send({
    orderType: 'takeaway',
    status: 'held',
    items: [{ productId: prodId, quantity: 1 }],
  });
  assert.equal(held2Res.status, 201);

  const delHeldRes = await ownerAgent.delete(`/api/orders/${held2Res.body.order._id}`);
  assert.equal(delHeldRes.status, 200);

  const remainingHeld = await ownerAgent.get('/api/orders?status=held');
  assert.equal(remainingHeld.status, 200);
  assert.equal(remainingHeld.body.orders.length, 0);
});
