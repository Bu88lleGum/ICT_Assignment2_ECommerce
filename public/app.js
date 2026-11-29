// Send an HTTP request and display the actual status and response body.
async function sendRequest(method, url, body) {
    document.getElementById('request').textContent = method + ' ' + url;
    document.getElementById('status').textContent = 'Loading...';
    const options = { method: method };
    if (body !== undefined) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(body);
    }
    try {
        const response = await fetch(url, options);
        document.getElementById('status').textContent = 'HTTP ' + response.status;
        if (response.status === 204) {
            document.getElementById('output').textContent = 'No Content (deleted successfully)';
        } else {
            const data = await response.json();
            document.getElementById('output').textContent = JSON.stringify(data, null, 2);
        }
    } catch (error) {
        document.getElementById('status').textContent = 'Request failed';
        document.getElementById('output').textContent = error.message;
    }
}

// Customers, employees and products share the same CRUD actions.
function manage(resource, method) {
    const form = document.getElementById(resource);
    const url = '/api/' + resource;
    if (method === 'LIST') {
        sendRequest('GET', url);
        return;
    }
    const id = form.elements.id.valueAsNumber;
    if (method !== 'POST' && (!Number.isInteger(id) || id <= 0)) {
        alert('Enter a positive record ID.');
        return;
    }
    if (method === 'GET' || method === 'DELETE') {
        sendRequest(method, url + '/' + id);
        return;
    }
    // PATCH updates stock without requiring the name or price.
    if (method === 'PATCH') {
        if (!form.elements.stock_quantity.reportValidity()) return;
        sendRequest('PATCH', url + '/' + id, { stock_quantity: form.elements.stock_quantity.valueAsNumber });
        return;
    }
    // ID is not part of the data sent in POST or PUT.
    // Check the required input fields; POST ignores the ID field.
    for (const input of form.querySelectorAll('input[required]')) {
        if (!input.reportValidity()) return;
    }
    const data = { name: form.elements.name.value };
    if (resource === 'products') {
        data.price = form.elements.price.valueAsNumber;
        data.stock_quantity = form.elements.stock_quantity.valueAsNumber;
    } else {
        data.email = form.elements.email.value;
        if (resource === 'customers') data.phone = form.elements.phone.value;
        if (resource === 'employees') data.role = form.elements.role.value;
    }
    if (method === 'POST') {
        sendRequest('POST', url, data);
    } else {
        sendRequest('PUT', url + '/' + id, data);
    }
}

function viewOrder() {
    const id = document.getElementById('order-id').valueAsNumber;
    if (!Number.isInteger(id) || id <= 0) {
        alert('Enter a positive order ID.');
        return;
    }
    sendRequest('GET', '/api/orders/' + id);
}

function addItem() {
    // Copy the existing input row and clear its values.
    const container = document.getElementById('order-items');
    const row = container.firstElementChild.cloneNode(true);
    for (const input of row.querySelectorAll('input')) input.value = '';
    container.appendChild(row);
}

function removeItem(button) {
    const container = document.getElementById('order-items');
    if (container.children.length > 1) button.parentElement.remove();
}

function placeOrder() {
    const customer = document.getElementById('customer-id');
    if (!customer.reportValidity()) return;
    const items = [];
    for (const row of document.querySelectorAll('#order-items .item')) {
        const product = row.querySelector('.product-id');
        const quantity = row.querySelector('.quantity');
        if (!product.reportValidity() || !quantity.reportValidity()) return;
        items.push({ product_id: product.valueAsNumber, quantity: quantity.valueAsNumber });
    }
    sendRequest('POST', '/api/orders', { customer_id: customer.valueAsNumber, items: items });
}

// All form actions are explicit buttons, not browser navigation.
for (const form of document.querySelectorAll('form')) {
    form.addEventListener('submit', (event) => event.preventDefault());
}
