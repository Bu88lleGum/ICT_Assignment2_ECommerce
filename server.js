require('dotenv').config();
const express = require('express');
const path = require('path');
const pool = require('./db');

const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helpers shared by the routes.
function validText(value) {
    return typeof value === 'string' && value.trim() !== '';
}

function validEmail(value) {
    return validText(value) && value.includes('@');
}

function validInteger(value) {
    return Number.isInteger(value) && value >= 0 && value <= 2147483647;
}

function validPrice(value) {
    return typeof value === 'number' && Number.isFinite(value)
        && value >= 0 && value <= 99999999.99;
}

function validId(value) {
    return validInteger(value) && value > 0;
}

function sendDbError(res, err) {
    if (err.code === '23505') {
        return res.status(409).json({ error: 'Email already exists' });
    }
    if (err.code === '23503') {
        return res.status(409).json({ error: 'Record is linked to an order' });
    }
    console.error(err);
    res.status(500).json({ error: 'Database error' });
}

function sendOne(res, result) {
    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Record not found' });
    }
    res.json(result.rows[0]);
}

// ---------------- CUSTOMERS ----------------
app.get('/api/customers', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM customers ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.get('/api/customers/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    try {
        const result = await pool.query('SELECT * FROM customers WHERE id = $1', [id]);
        sendOne(res, result);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.post('/api/customers', async (req, res) => {
    const { name, email, phone } = req.body || {};
    if (!validText(name) || !validEmail(email) || !validText(phone)) {
        return res.status(400).json({ error: 'name, email and phone are required' });
    }
    try {
        const result = await pool.query(
            'INSERT INTO customers (name, email, phone) VALUES ($1, $2, $3) RETURNING *',
            [name.trim(), email.trim(), phone.trim()]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.put('/api/customers/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { name, email, phone } = req.body || {};
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    if (!validText(name) || !validEmail(email) || !validText(phone)) {
        return res.status(400).json({ error: 'name, email and phone are required' });
    }
    try {
        const result = await pool.query(
            'UPDATE customers SET name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING *',
            [name.trim(), email.trim(), phone.trim(), id]
        );
        sendOne(res, result);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.delete('/api/customers/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    try {
        const result = await pool.query('DELETE FROM customers WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Record not found' });
        }
        res.status(204).end();
    } catch (err) {
        sendDbError(res, err);
    }
});

// ---------------- EMPLOYEES ----------------
app.get('/api/employees', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM employees ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.get('/api/employees/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    try {
        const result = await pool.query('SELECT * FROM employees WHERE id = $1', [id]);
        sendOne(res, result);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.post('/api/employees', async (req, res) => {
    const { name, email, role } = req.body || {};
    if (!validText(name) || !validEmail(email) || !validText(role)) {
        return res.status(400).json({ error: 'name, email and role are required' });
    }
    try {
        const result = await pool.query(
            'INSERT INTO employees (name, email, role) VALUES ($1, $2, $3) RETURNING *',
            [name.trim(), email.trim(), role.trim()]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.put('/api/employees/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { name, email, role } = req.body || {};
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    if (!validText(name) || !validEmail(email) || !validText(role)) {
        return res.status(400).json({ error: 'name, email and role are required' });
    }
    try {
        const result = await pool.query(
            'UPDATE employees SET name = $1, email = $2, role = $3 WHERE id = $4 RETURNING *',
            [name.trim(), email.trim(), role.trim(), id]
        );
        sendOne(res, result);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.delete('/api/employees/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    try {
        const result = await pool.query('DELETE FROM employees WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Record not found' });
        }
        res.status(204).end();
    } catch (err) {
        sendDbError(res, err);
    }
});

// ---------------- PRODUCTS ----------------
app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.get('/api/products/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    try {
        const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
        sendOne(res, result);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.post('/api/products', async (req, res) => {
    const { name, price, stock_quantity } = req.body || {};
    if (!validText(name) || !validPrice(price) || !validInteger(stock_quantity)) {
        return res.status(400).json({ error: 'name, non-negative price and integer stock_quantity are required' });
    }
    try {
        const result = await pool.query(
            'INSERT INTO products (name, price, stock_quantity) VALUES ($1, $2, $3) RETURNING *',
            [name.trim(), price, stock_quantity]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.put('/api/products/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { name, price, stock_quantity } = req.body || {};
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    if (!validText(name) || !validPrice(price) || !validInteger(stock_quantity)) {
        return res.status(400).json({ error: 'name, non-negative price and integer stock_quantity are required' });
    }
    try {
        const result = await pool.query(
            'UPDATE products SET name = $1, price = $2, stock_quantity = $3 WHERE id = $4 RETURNING *',
            [name.trim(), price, stock_quantity, id]
        );
        sendOne(res, result);
    } catch (err) {
        sendDbError(res, err);
    }
});

app.delete('/api/products/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    try {
        const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Record not found' });
        }
        res.status(204).end();
    } catch (err) {
        sendDbError(res, err);
    }
});

// A partial update: only the inventory changes.
app.patch('/api/products/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { stock_quantity } = req.body || {};
    if (!validId(id) || !validInteger(stock_quantity)) {
        return res.status(400).json({ error: 'Valid ID and non-negative integer stock_quantity required' });
    }
    try {
        const result = await pool.query(
            'UPDATE products SET stock_quantity = $1 WHERE id = $2 RETURNING *',
            [stock_quantity, id]
        );
        sendOne(res, result);
    } catch (err) {
        sendDbError(res, err);
    }
});

// ---------------- ORDERS ----------------
// SQL NUMERIC preserves exact monetary values; pg returns them as strings.
const orderSummary = `SELECT orders.id, orders.customer_id, customers.name AS customer_name,
    orders.created_at, SUM(order_items.quantity * order_items.unit_price) AS total
    FROM orders JOIN customers ON customers.id = orders.customer_id
    JOIN order_items ON order_items.order_id = orders.id`;
const orderGroup = ' GROUP BY orders.id, customers.name';

app.get('/api/orders', async (req, res) => {
    try {
        const result = await pool.query(orderSummary + orderGroup + ' ORDER BY orders.id');
        res.json(result.rows);
    } catch (err) {
        sendDbError(res, err);
    }
});

// Used for both order details and the response after placing an order.
async function getOrder(db, id) {
    const order = await db.query(orderSummary + ' WHERE orders.id = $1' + orderGroup, [id]);
    if (order.rows.length === 0) return null;
    const items = await db.query(`SELECT order_items.product_id, products.name AS product_name,
        order_items.quantity, order_items.unit_price,
        order_items.quantity * order_items.unit_price AS line_total
        FROM order_items JOIN products ON products.id = order_items.product_id
        WHERE order_id = $1 ORDER BY order_items.id`, [id]);
    return { ...order.rows[0], items: items.rows };
}

app.get('/api/orders/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    try {
        const order = await getOrder(pool, id);
        if (!order) return res.status(404).json({ error: 'Order not found' });
        res.json(order);
    } catch (err) {
        sendDbError(res, err);
    }
});

// Place one order containing one or more different products.
app.post('/api/orders', async (req, res) => {
    const { customer_id, items } = req.body || {};
    if (!validId(customer_id) || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'customer_id and at least one item required' });
    }
    const productIds = [];
    for (const item of items) {
        if (!item || !validId(item.product_id) || !validId(item.quantity)) {
            return res.status(400).json({ error: 'Each item needs a valid product_id and positive quantity' });
        }
        if (productIds.includes(item.product_id)) {
            return res.status(400).json({ error: 'List each product only once' });
        }
        productIds.push(item.product_id);
    }

    // All order queries use one connection and one transaction.
    let client;
    try {
        client = await pool.connect();
        await client.query('BEGIN');
        const customer = await client.query('SELECT id FROM customers WHERE id = $1', [customer_id]);
        if (customer.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Customer not found' });
        }
        const created = await client.query(
            'INSERT INTO orders (customer_id) VALUES ($1) RETURNING id', [customer_id]
        );
        const orderId = created.rows[0].id;
        // A fixed product order avoids different transactions locking products in opposite order.
        items.sort((a, b) => a.product_id - b.product_id);
        for (const item of items) {
            // Lock the row until COMMIT/ROLLBACK to prevent selling the same stock twice.
            const result = await client.query('SELECT * FROM products WHERE id = $1 FOR UPDATE', [item.product_id]);
            if (result.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ error: 'Product not found' });
            }
            const product = result.rows[0];
            if (product.stock_quantity < item.quantity) {
                await client.query('ROLLBACK');
                return res.status(409).json({ error: 'Not enough stock for ' + product.name });
            }
            // Save the purchase price so future price changes do not change old totals.
            await client.query(`INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                VALUES ($1, $2, $3, $4)`, [orderId, product.id, item.quantity, product.price]);
            await client.query('UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
                [item.quantity, product.id]);
        }
        const order = await getOrder(client, orderId);
        await client.query('COMMIT');
        res.status(201).json(order);
    } catch (err) {
        if (client) await client.query('ROLLBACK').catch(console.error);
        sendDbError(res, err);
    } finally {
        if (client) client.release();
    }
});

// Unknown API routes and malformed JSON should also return JSON errors.
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
});

// Check the database before accepting HTTP requests.
pool.query('SELECT 1 FROM customers LIMIT 1')
    .then(() => app.listen(PORT, () => console.log('Server running at http://localhost:' + PORT)))
    .catch((err) => {
        console.error('Cannot start: check PostgreSQL connection and database.sql.', err.message);
        process.exit(1);
    });
