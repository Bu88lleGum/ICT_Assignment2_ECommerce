// Optional automated HTTP test. Run while the actual application is running.
// It creates test records and one valid order in your local demo database.
const assert = require('node:assert/strict');
const BASE = 'http://127.0.0.1:3000/api';
let passed = 0;

async function request(method, path, expectedStatus, body) {
    const options = { method };
    if (body !== undefined) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(body);
    }
    const res = await fetch(BASE + path, options);
    const text = await res.text();
    assert.equal(res.status, expectedStatus, method + ' ' + path + ': ' + text);
    passed++;
    console.log('PASS', res.status, method, path);
    return text ? JSON.parse(text) : null;
}

async function run() {
    const stamp = Date.now();
    const customerData = { name: 'Test Customer', email: `test${stamp}@example.com`, phone: '+77000000000' };
    const employeeData = { name: 'Test Employee', email: `staff${stamp}@example.com`, role: 'Sales' };
    const productData = { name: 'Test Notebook', price: 12.50, stock_quantity: 10 };
    const customer = await request('POST', '/customers', 201, customerData);
    const c = '/customers/' + customer.id;
    assert.ok((await request('GET', '/customers', 200)).some(x => x.id === customer.id));
    assert.equal((await request('GET', c, 200)).email, customerData.email);
    customerData.name = 'Updated Customer';
    assert.equal((await request('PUT', c, 200, customerData)).name, customerData.name);
    await request('POST', '/customers', 409, customerData);
    await request('POST', '/customers', 400, { name: '' });
    const disposable = await request('POST', '/customers', 201, { ...customerData, email: `delete${stamp}@example.com` });
    await request('DELETE', '/customers/' + disposable.id, 204);
    await request('GET', '/customers/' + disposable.id, 404);

    const employee = await request('POST', '/employees', 201, employeeData);
    const e = '/employees/' + employee.id;
    assert.ok((await request('GET', '/employees', 200)).some(x => x.id === employee.id));
    await request('GET', e, 200);
    employeeData.role = 'Manager';
    assert.equal((await request('PUT', e, 200, employeeData)).role, 'Manager');
    await request('DELETE', e, 204);
    await request('GET', e, 404);

    const product = await request('POST', '/products', 201, productData);
    const p = '/products/' + product.id;
    assert.ok((await request('GET', '/products', 200)).some(x => x.id === product.id));
    assert.equal(Number((await request('GET', p, 200)).price), 12.50);
    productData.name = 'Updated Notebook';
    await request('PUT', p, 200, productData);
    assert.equal((await request('PATCH', p, 200, { stock_quantity: 8 })).stock_quantity, 8);
    await request('PATCH', p, 400, { stock_quantity: -1 });
    const product2 = await request('POST', '/products', 201, { name: 'Test Pen', price: 3.25, stock_quantity: 5 });
    const p2 = '/products/' + product2.id;
    const disposableProduct = await request('POST', '/products', 201, { ...productData, name: 'Delete me' });
    await request('DELETE', '/products/' + disposableProduct.id, 204);
    await request('GET', '/products/' + disposableProduct.id, 404);

    const orderData = { customer_id: customer.id, items: [
        { product_id: product.id, quantity: 2 }, { product_id: product2.id, quantity: 3 }
    ] };
    const order = await request('POST', '/orders', 201, orderData);
    assert.equal(Number(order.total), 34.75);
    assert.equal(order.items.length, 2);
    assert.ok((await request('GET', '/orders', 200)).some(x => x.id === order.id));
    assert.equal(Number((await request('GET', '/orders/' + order.id, 200)).total), 34.75);
    assert.equal((await request('GET', p, 200)).stock_quantity, 6);
    assert.equal((await request('GET', p2, 200)).stock_quantity, 2);

    // The first line could succeed; the second fails. Neither may remain saved.
    const before = (await request('GET', '/orders', 200)).length;
    await request('POST', '/orders', 409, { customer_id: customer.id, items: [
        { product_id: product.id, quantity: 1 }, { product_id: product2.id, quantity: 999 }
    ] });
    assert.equal((await request('GET', p, 200)).stock_quantity, 6);
    assert.equal((await request('GET', p2, 200)).stock_quantity, 2);
    assert.equal((await request('GET', '/orders', 200)).length, before);
    await request('POST', '/orders', 400, { customer_id: customer.id, items: [] });
    await request('POST', '/orders', 404, { customer_id: disposable.id, items: orderData.items });
    await request('POST', '/orders', 404, { customer_id: customer.id, items: [{ product_id: disposableProduct.id, quantity: 1 }] });
    await request('POST', '/orders', 400, { customer_id: customer.id, items: [{ product_id: product.id, quantity: 0 }] });
    await request('POST', '/orders', 400, { customer_id: customer.id, items: [orderData.items[0], orderData.items[0]] });
    await request('PUT', p, 200, { ...productData, price: 20, stock_quantity: 6 });
    assert.equal(Number((await request('GET', '/orders/' + order.id, 200)).total), 34.75);
    await request('DELETE', c, 409);
    await request('DELETE', p, 409);
    await request('GET', '/unknown', 404);
    const bad = await fetch(BASE + '/customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
    assert.equal(bad.status, 400);
    assert.equal((await bad.json()).error, 'Invalid JSON');
    passed++;
    console.log('PASS 400 malformed JSON');
    console.log(`\nSUCCESS: ${passed} HTTP checks passed, including stock and rollback assertions.`);
}

run().catch(error => {
    console.error('TEST FAILED:', error.message);
    process.exitCode = 1;
});
