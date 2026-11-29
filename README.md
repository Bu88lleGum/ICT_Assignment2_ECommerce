# ICT Assignment 2 — E-Commerce Web Service

A small web application using Node.js, Express, PostgreSQL, HTML, CSS and JavaScript.
It follows the REST API and PostgreSQL examples in course Modules 5–6 and continues the **domain** of Assignment 1 (the Java source is not needed).

## Run (Windows or macOS/Linux)

### Option A: Docker Desktop — shortest setup

1. Extract the ZIP. Open `ICT_Assignment2_ECommerce` as a folder in IntelliJ IDEA, WebStorm or VS Code.
2. Start Docker Desktop and wait until its engine is ready.
3. In a terminal opened in the extracted project folder, run:

```powershell
docker compose up --build
```

The first run downloads Node.js/PostgreSQL images and npm dependencies (internet required). The database and demo records are initialized automatically. Keep the terminal running. Open **http://localhost:3000**.

To stop, press Ctrl+C in the Compose terminal or run `docker compose down` in another terminal. The named database volume retains data. Start it again using `docker compose up`.

**Reset ONLY this demo database (destructive):** `docker compose down -v`, then `docker compose up --build`. This deletes records stored in this project's Compose volume. Do not use a global Docker purge.

### Option B: Native setup, as in the course

Requires Node.js 20+ and local PostgreSQL (with pgAdmin or psql).

1. Start PostgreSQL. In pgAdmin create a new database named `ecommerce` (right-click Databases > Create > Database).
2. Open Query Tool for the **ecommerce** database and execute `database.sql` once in the empty database. It creates five tables and sample data.
3. Open a PowerShell terminal in this folder. Configure the PostgreSQL login you used during installation:

```powershell
$env:PGHOST = 'localhost'
$env:PGPORT = '5432'
$env:PGUSER = 'postgres'
$env:PGPASSWORD = 'YOUR_POSTGRES_PASSWORD'
$env:PGDATABASE = 'ecommerce'
npm install
npm start
```

Open **http://localhost:3000**. Stop the Node process with Ctrl+C. The application is local-only coursework; do not expose it to the public Internet. The `postgres` password in the Compose file is for this isolated demo only. Do not store your real password in Git.

## Demo on a fresh database

- Use Customers > List; customer 1 is already present.
- Employees > List; employee 1 has the role Sales. Create, update and delete another employee.
- Products > List; products are Java Basics (ID 1, 7000 KZT, 6 in stock), Headphones (ID 2, 15000 KZT, 4), T-Shirt (ID 3, 5500 KZT, 8).
- Add/update/view/delete a new unreferenced product. Update stock with PATCH.
- Orders: customer ID 1, product ID 1 quantity 2; add item, product ID 2 quantity 1. Place order. Expected total: 29000 KZT. Stocks become 4 and 3 on a fresh database. Use Orders > View with returned ID.
- Try an order of 999 units: expect HTTP 409. Existing stock must stay unchanged.
- View a nonexistent ID: HTTP 404. Delete a customer/product linked to an order: HTTP 409 (foreign key protects order history).
- Each response panel shows HTTP status and JSON. For a successful DELETE it shows 204 with no JSON body.

## REST API

`GET /api/customers`, `GET /api/customers/:id`, `POST /api/customers`, `PUT /api/customers/:id`, `DELETE /api/customers/:id`.
Same five methods for `/api/employees` and `/api/products`.

`PATCH /api/products/:id` changes stock only. `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders` lists, views and creates orders. The order POST body uses `customer_id` and an `items` array with `product_id` and `quantity` for each line. One product must appear at most once per order. Employees' roles are informational, not an authentication system. Customer and employee emails are unique within their own tables. PostgreSQL NUMERIC values are returned by pg as decimal strings; the server calculates order totals in SQL.

## Testing

Open `requests.http` in IntelliJ IDEA/WebStorm HTTP Client and run the requests individually. Some IDE editions may require a different client; Postman or curl work as well. Adjust IDs to match responses from your own database. 

With the real application running, execute this in a separate terminal with Node 20+ (even if the application itself runs inside Docker):

```powershell
node test-api.js
```

The automated HTTP test verifies all required operations, valid/invalid status codes, totals, stock updates, rollback and preservation of the original price. It creates uniquely named test records and leaves one valid test order and its related rows. Do not run on a real/production database. If any check fails, it prints TEST FAILED and exits with a nonzero code. Use the actual output for your oral defense, not the expected results as proof of testing.

## Files

- `server.js`: Express routes and business rules. Explicit CRUD routes follow the course example.
- `db.js`: PostgreSQL connection pool.
- `database.sql`: tables, constraints and demo data.
- `public/`: simple HTML/CSS/JS interface (no React, no frameworks).
- `requests.http`, `test-api.js`: REST tests.
- `Dockerfile`, `compose.yaml`: optional local launcher, not required by the assignment.
- `diagrams/`: editable `.drawio` files and PNG previews.
- `docs/Assignment2_Report.pdf`: English report with source-code annex and fillable cover (student name, ID, date).
- `docs/ORAL_DEFENSE_RU.md`: explanations of modules 5 and 6 and this implementation.

## Before submitting

Open the PDF in Adobe Acrobat Reader or a PDF viewer supporting forms; fill in full name, student ID and actual submission date, then save the filled file as `StudentFullName-assignment2-report.pdf`. Check that the fields are visible after reopening. The report contains the source code, so a new GitHub link is optional. Recommended: create a separate repository `ICT_Assignment2_ECommerce` and push this project yourself; do not overwrite Assignment 1. Do not commit `node_modules` or real passwords. Run the API tests and add a short actual-results note or screenshot to your submission if desired.

Course source: https://github.com/cllckn/information-and-communication-technologies/tree/main/assignments/assignment2
