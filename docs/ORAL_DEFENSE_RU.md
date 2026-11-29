# ICT Assignment 2 — шпаргалка для защиты

Материал основан на Module 5 (Database Management Systems), Module 6 (Web Applications, Web Services, and Basic User Interaction) и на исходниках этого проекта. Прочитай сначала разделы 1–3, затем открой код рядом и повтори демонстрацию. Термины приведены на английском, чтобы было проще отвечать преподавателю.

## 1. Что мы сделали и как это связано с первым заданием

Assignment 1 — консольный интернет-магазин на Java: `User`, `Customer`, `Employee`, `Product`, `Order`, `OrderItem`, `Store`, `ArrayList`. При завершении программы данные терялись. Assignment 2 — та же предметная область, но новый стек и способ взаимодействия.

| Assignment 1 | Assignment 2 |
|---|---|
| Main.java (консоль) | HTML/CSS/JS (браузер) |
| Store.java (бизнес-логика) | server.js (обработчики запросов) |
| Java-классы | 5 таблиц PostgreSQL |
| ArrayList | PostgreSQL, данные сохраняются |
| OrderItem | order_items: товар, количество, цена на момент покупки |
| UML Class Diagram | UML Deployment Diagram + ER Diagram |

У задания нет требования продолжать тот же Git-репозиторий. Лучше хранить проекты отдельно. Пароли, наследование Book/Electronics/Clothing, loyalty points и полноценная система ролей доступа из первого задания не нужны во втором. Роль сотрудника здесь обычное текстовое поле (Sales, Manager и т.п.), а не система авторизации.

## 2. Module 5 — Database Management Systems (DBMS)

### 2.1 Data, information, database, DBMS

- Data — данные (например, число 7000).
- Information — данные с контекстом (7000 KZT — цена книги Java Basics).
- Database — организованная совокупность связанных данных, обычно сохраняющаяся между запусками.
- DBMS — программная система управления базами данных. PostgreSQL — DBMS; `ecommerce` — конкретная база данных.
- Database system — база данных + DBMS + клиенты. Клиентами могут быть pgAdmin и наш Node.js.
- Metadata — описание данных: структура таблиц, названия и типы столбцов, ключи и ограничения.

Память RAM быстрая, но данные массива не сохраняются после остановки процесса. DBMS позволяет хранить данные, выполнять запросы, поддерживать согласованность и разграничивать доступ. Data integration — согласованное хранение без лишнего дублирования; data integrity — корректность и согласованность; data security — защита доступа; data abstraction — приложение работает с логическими таблицами, а не с дисковыми файлами напрямую.

### 2.2 Relational vs NoSQL

Relational database (RDBMS) организует данные в таблицы со связями и определённой схемой. PostgreSQL, MySQL, Oracle, SQL Server — примеры. SQL — язык запросов к реляционной базе. MongoDB — документная NoSQL DBMS: collection содержит документы, похожие на JSON (фактически BSON). NoSQL также включает key-value, graph и wide-column модели. MongoDB может хранить связанные данные вложенно или ссылками; SQL использует таблицы и ключи.

Мы выбрали PostgreSQL: отношения заказов, товаров и покупателей удобно описать FK, а денежные расчёты и целостность поддерживает база. Это также соответствует примеру Node.js + pg из Module 6. SQLite здесь не выбираем, потому что задание допускает PostgreSQL или MongoDB.

### 2.3 Database development lifecycle

1. Requirement analysis — выяснить, какие операции и данные нужны.
2. Design — составить ER-модель, таблицы, связи, ключи и правила.
3. Implementation — создать таблицы через SQL, подключить приложение и проверить.
4. Maintenance — поддерживать базу: резервные копии, обновления, безопасность, исправления.

Business rule — правило предметной области. Data-oriented rule: каждый заказ связан с одним клиентом. Process-oriented rule: при покупке уменьшаем количество товара на складе. Первое можно частично обеспечить foreign key; второе реализовано в бизнес-логике Node.js и SQL.

### 2.4 ER model и термины реляционной модели

- Entity — сущность: customer, product, order.
- Attribute — свойство: name, email, price.
- Relationship — связь сущностей: клиент имеет заказы.
- Table/relation — таблица; row/record/tuple — строка; column/attribute — столбец.
- Primary key (PK) — уникальный идентификатор строки, не может быть NULL. Например, `customers.id`.
- Foreign key (FK) — ссылка на ключ другой таблицы. `orders.customer_id` ссылается на `customers.id`.
- Cardinality — количество связанных объектов. 1:1, 1:M, M:N. Один клиент может иметь несколько заказов (1:M). Заказ содержит несколько товаров, товар может быть во многих заказах (M:N). Промежуточная таблица `order_items` превращает эту связь в две 1:M.
- Constraint — ограничение: NOT NULL, UNIQUE, CHECK, REFERENCES.
- Schema — описание структуры таблиц; в PostgreSQL schema также называется пространство имён для объектов базы (например, public).

Схема нашего проекта:

```text
customers  1 --- 0..* orders  1 --- 1..* order_items  0..* --- 1 products
employees (отдельная таблица)
```

Один заказ имеет одного клиента. Минимум один item обеспечивает API, а не один только FK. У клиента может ещё не быть заказов. У товара может ещё не быть продаж. Сотрудник хранится отдельно: требования не обязывают назначать сотрудника каждому заказу.

### 2.5 SQL и CRUD

CRUD = Create, Read, Update, Delete. В SQL это INSERT, SELECT, UPDATE, DELETE. Команды CREATE DATABASE, CREATE TABLE создают структуру, а не выполняют CRUD записей.

```sql
CREATE DATABASE ecommerce;
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock_quantity INTEGER NOT NULL CHECK (stock_quantity >= 0)
);
INSERT INTO products (name, price, stock_quantity) VALUES ('Pen', 200, 10);
SELECT * FROM products WHERE id = 1;
UPDATE products SET stock_quantity = 8 WHERE id = 1;
DELETE FROM products WHERE id = 1;
```

Обрати внимание:
- SERIAL — PostgreSQL создаёт последовательность и автоматически выдаёт новые целочисленные ID. Это не гарантирует, что в последовательности не будет пропусков.
- TEXT — строка, INTEGER — целое число, NUMERIC(10,2) — точное десятичное число с 10 цифрами всего и 2 после точки. Хорошо для денежных значений.
- TIMESTAMP — дата и время; DEFAULT CURRENT_TIMESTAMP задаёт время создания.
- NOT NULL не разрешает отсутствие значения, но не запрещает пустую строку; её проверяет JS.
- UNIQUE — нельзя повторять email в своей таблице.
- CHECK — например, количество не может быть отрицательным.
- WHERE — какие строки читаем или меняем; забывать WHERE в UPDATE/DELETE опасно.
- ORDER BY id — упорядочивает строки.
- RETURNING * — PostgreSQL возвращает изменённую/добавленную строку сразу.
- JOIN — соединяет данные таблиц по связанным столбцам. Например, получить имя клиента вместе с заказом.
- SUM — складывает суммы строк; GROUP BY orders.id — группирует строки по заказам, чтобы у каждого заказа был свой total.

`JOIN`, `SUM`, транзакции и `FOR UPDATE` — небольшие дополнения к базовому SQL из курса, нужные для корректного заказа. Не нужно знать продвинутую оптимизацию, только их смысл.

### 2.6 Driver (драйвер базы данных)

Database driver — библиотека для подключения программы к DBMS, отправки запросов и получения результатов. В Java это JDBC, в Node.js у нас `pg`. Connection pool — набор переиспользуемых соединений с базой, чтобы не создавать новое соединение для каждого запроса.

```js
const { Pool } = require('pg');
const pool = new Pool({ host: 'localhost', user: 'postgres', password: '...', database: 'ecommerce' });
const result = await pool.query('SELECT * FROM products WHERE id = $1', [1]);
```

`$1` — placeholder (параметр запроса), `[1]` — значение. Не подставляем пользовательский текст внутрь SQL через `+` — это предотвращает SQL injection. `result.rows` — массив строк, `result.rows[0]` — первая строка. Если rows пуст, запись не найдена.

## 3. Module 6 — Web Applications, Web Services and Basic User Interaction

### 3.1 Client-server и архитектура

Client — браузер/HTTP Client, который отправляет request. Server — Node.js-приложение, которое принимает запрос и возвращает response. Protocol — правила обмена данными. HTTP (Hypertext Transfer Protocol) описывает запрос и ответ. Port — номер точки входа сетевого сервиса; 3000 у Node.js, 5432 у PostgreSQL.

Three-tier architecture: Presentation layer (HTML/CSS/JS) → Application layer (Node.js + Express) → Data layer (PostgreSQL). Это логические уровни. Не обязательно три физических компьютера: всё можно запустить локально.

UML Deployment Diagram — показывает, где исполняется приложение (nodes, devices, execution environments, artifacts), и какие сетевые соединения используются. Не путать с Class Diagram (классы и отношения) или ER Diagram (таблицы и ключи).

Synchronous communication — клиент посылает запрос и получает ответ; вызывающая операция ждёт результат. Asynchronous communication — компоненты могут передавать/получать события независимо, без ожидания немедленного ответа (очереди, уведомления). Async/await в Node.js — неблокирующее ожидание I/O, это не означает, что наш REST автоматически превращается в асинхронный протокол взаимодействия. Наш браузер отправляет HTTP-запрос и ожидает HTTP-ответ.

Scalability — возможность системы справляться с растущей нагрузкой; vertical scaling — более мощный сервер, horizontal scaling — несколько экземпляров. SOA — архитектура независимых сервисов, обменивающихся запросами; microservices — частный подход к разделению системы на небольшие самостоятельно развёртываемые сервисы. У нас один Node.js-сервис, не микросервисы. В курсе также обсуждаются способы API-коммуникации (например, REST, SOAP, RPC); здесь нужен только REST.

### 3.2 Node.js и npm

JavaScript — язык программирования. Node.js — среда исполнения JS вне браузера. Express.js — веб-фреймворк для Node.js, упрощает HTTP-маршруты и обработку запросов. npm — менеджер пакетов Node.js.

```bash
npm install
npm start
```

`package.json` содержит имя проекта, зависимости, scripts. `npm install` устанавливает зависимости в node_modules. `npm start` выполняет `node server.js`. В курсе для нового проекта используется `npm init -y` и `npm install express pg`. У нас package.json уже создан; повторно init не нужен.

`const express = require('express')` — импорт CommonJS. `const { Pool } = require('pg')` — достаём свойство Pool из экспортированного объекта (destructuring). `module.exports = pool` — другой JS-файл может получить pool через require('./db'). `const` — переменная, которой нельзя присвоить новое значение; объект/массив при этом можно менять. `let` — можно присваивать повторно. `function` объявляет функцию. `(req, res) => { ... }` — arrow function. `return` завершает функцию, предотвращая повторный ответ.

Node.js обрабатывает JavaScript через event loop. В синхронной операции поток JS занят до завершения. Асинхронный I/O позволяет другим запросам обрабатываться во время ожидания базы. `async` делает функцию возвращающей Promise. `await` ждёт Promise внутри этой функции, не блокируя весь event loop. `try/catch` ловит ошибку; `finally` выполняется в любом случае.

### 3.3 JSON, HTML, CSS, JS, DOM

JSON = JavaScript Object Notation. Текстовый формат обмена данными. JSON-объект содержит пары ключ-значение; массив — список значений. В JSON имена свойств и строки в двойных кавычках. JSON не поддерживает undefined/функции. `JSON.stringify(obj)` преобразует объект в строку JSON; `JSON.parse(str)` обратно в JS-объект.

HTML — структура страницы, формы, input, button, div. CSS — внешний вид, отступы, сетка, responsive layout. JavaScript — поведение, отправка запросов, обработка действий пользователя. DOM (Document Object Model) — представление HTML как дерева объектов. `document.getElementById('output')` находит элемент; `textContent` меняет текст безопасно, без интерпретации HTML. `querySelectorAll` выбирает несколько элементов. `onclick` вызывает функцию по клику; `addEventListener` подписывается на событие. `event.preventDefault()` отменяет стандартную отправку формы. `valueAsNumber` получает число из input type=number. `fetch` отправляет HTTP-запрос, `response.json()` читает ответ.

### 3.4 REST API, HTTP methods, status codes

API = Application Programming Interface, контракт взаимодействия программ. Web service — сервис, доступный по сети. REST (Representational State Transfer) — архитектурный стиль: ресурсы идентифицируются URL, HTTP-методы определяют действия, запросы самостоятельны (stateless). JSON — представление данных, а не сам REST.

| Method | Meaning | SQL | Example |
|---|---|---|---|
| GET | Read, no modification | SELECT | GET /api/products/1 |
| POST | Create | INSERT | POST /api/products |
| PUT | Full update of mutable fields | UPDATE | PUT /api/customers/1 |
| PATCH | Partial update | UPDATE | PATCH /api/products/1 (stock only) |
| DELETE | Remove | DELETE | DELETE /api/products/4 |

GET is safe and idempotent (не меняет состояние), PUT и DELETE по семантике идемпотентны (повтор не меняет итоговое состояние, хотя ответ DELETE второй раз может быть 404). POST обычно неидемпотентен: повторное размещение заказа создаст ещё один заказ. Наш PATCH задаёт абсолютное значение stock, поэтому повтор даёт тот же итог.

HTTP request = method + URL + headers + optional body. HTTP response = status code + headers + optional body. `Content-Type: application/json` сообщает формат тела. URL path `/api/products/1` содержит path parameter `id=1`. Query string `?name=...` — дополнительный параметр; у нашего проекта поиск по имени не требуется.

Status codes:
- 200 OK — успешное чтение или обновление.
- 201 Created — новая запись/заказ создан.
- 204 No Content — успешное удаление, без JSON тела.
- 400 Bad Request — данные неверны, отсутствует обязательное поле, неправильный ID или JSON.
- 401 Unauthorized — нужна аутентификация (в нашем проекте не используется).
- 403 Forbidden — отказ в доступе (не реализовано).
- 404 Not Found — запись или маршрут отсутствует.
- 409 Conflict — конфликт с текущим состоянием (мало товара, duplicate email, FK).
- 500 Internal Server Error — неожиданная ошибка сервера/базы.

### 3.5 Express и API testing

```js
const express = require('express');
const app = express();
app.use(express.json());
app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        sendDbError(res, err);
    }
});
app.listen(3000);
```

- `app` — объект Express-приложения.
- `app.use` — устанавливает middleware (обработчик, выполняющийся до маршрута или после него в случае ошибки). `express.json()` превращает JSON-тело в JS-объект `req.body`. `express.static` раздаёт HTML/CSS/JS.
- `app.get` регистрирует обработчик для GET по указанному адресу. `req` — request, `res` — response.
- `req.params.id` — ID из URL (строка); `Number(...)` преобразует в число; проверяем, что ID целый и положительный.
- `req.body` — данные из тела POST/PUT/PATCH.
- `res.json` формирует JSON с Content-Type; стандартный статус 200.
- `res.status(201).json(...)` задаёт код и отправляет JSON.
- `res.status(204).end()` заканчивает ответ без тела.
- `app.listen` запускает прослушивание порта.

HTTP Client в IntelliJ/WebStorm: открыть `requests.http`, нажимать зелёную стрелку у запроса, читать ответ. Postman — отдельная программа; curl — CLI. На Windows PowerShell используй именно curl.exe, чтобы не вызвать alias Invoke-WebRequest.

```powershell
curl.exe -i http://localhost:3000/api/products
curl.exe -i http://localhost:3000/api/products/1
```

`-i` показывает response headers; `-X` задаёт метод; `-H` заголовок; `-d` тело. Для POST/PUT/PATCH проще использовать requests.http, чтобы не бороться с экранированием JSON в PowerShell. Node.js test-api.js автоматически посылает HTTP-запросы и проверяет результат.

Module 6 также показывает взаимодействие между сервисами через axios и деплой через SFTP/PM2. Axios — HTTP-клиент; PM2 — менеджер процессов для фонового запуска/перезапуска приложения. В нашей задаче отдельные сервисы, удалённое развёртывание и PM2 не требуются. Docker Compose — необязательный способ локального запуска, а не часть бизнес-логики.

## 4. Как читать наш исходный код на защите

### db.js

`require('pg')` импортирует библиотеку. `new Pool({...})` задаёт конфигурацию. `process.env.PGHOST || 'localhost'` использует переменную окружения или значение по умолчанию. Пароль Compose — демонстрационный, реальные пароли не коммитим. `pool.on('error', ...)` обрабатывает ошибки простаивающих соединений. `module.exports = pool` экспортирует объект.

### database.sql

Читай таблицы сверху вниз. `customers`, `employees`, `products` — независимые таблицы. `orders` зависит от customers; `order_items` зависит от orders и products, поэтому создаётся последней. SQL сначала создаёт структуру, затем добавляет демонстрационные данные. Если база свежая, IDs клиентов/сотрудников и товаров начинаются с 1. Удаление используемого клиента/товара запрещается FK: сохраняем историю заказов. При неудачном INSERT в SERIAL возможен пропуск ID, это нормально.

### server.js: общий шаблон CRUD

Открой `server.js` и найди комментарии CUSTOMERS, EMPLOYEES, PRODUCTS, ORDERS. Первые три группы одинаковы по структуре, отличается SQL и поля. Не пытайся учить 394 строки наизусть — разбери один блок, потом остальные.

**Валидация:** `validText` проверяет тип и непустую строку; `validEmail` выполняет минимальную проверку наличия @; `validInteger` проверяет целое число от 0 до максимума PostgreSQL INT; `validId` требует положительное целое; `validPrice` допускает конечную неотрицательную цену в пределах NUMERIC(10,2). Ограничения SQL — второй уровень защиты. `sendDbError` преобразует PostgreSQL коды ошибок 23505 (unique violation) и 23503 (foreign key violation) в 409; `sendOne` возвращает первую строку или 404. Эти helpers убирают повторение кода.

**GET list:** SELECT * FROM customers ORDER BY id → rows → JSON.

**GET one:** Number(req.params.id) → validation → SELECT ... WHERE id = $1 → sendOne. Не найден — 404.

**POST:** `const { name, email, phone } = req.body || {}` берёт поля из тела, а если тела нет — пустой объект. Проверяем значения. INSERT использует параметры; RETURNING * возвращает созданную строку; ответ 201.

**PUT:** берём ID и все поля из запроса; SQL UPDATE SET ... WHERE id = $4 RETURNING *. Если строка не найдена, 404. ID не меняется.

**DELETE:** DELETE FROM ... WHERE id = $1 RETURNING id. Если не найдено, 404. Если есть FK из заказов, PostgreSQL не удаляет и возвращает ошибку 23503; наш API переводит её в 409. При успехе 204.

**PATCH products:** частичное изменение только stock_quantity. В отличие от PUT, не надо отправлять название и цену. Остаток может быть 0, но не отрицательным.

### server.js: ORDERS — самое важное

Объект заказа, который отправляет браузер:

```json
{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 2, "quantity": 1 }
  ]
}
```

Пользователь не передаёт цену и итог. Сервер берёт настоящую цену из БД, иначе клиент мог бы отправить цену 0. `Array.isArray(items)` проверяет массив; цикл `for...of` проходит по элементам. `includes` не позволяет повторить один product_id дважды; `push` добавляет ID. `items.sort((a,b) => a.product_id-b.product_id)` сортирует по ID, чтобы параллельные заказы блокировали товары в одинаковом порядке.

Алгоритм:
1. Проверить customer_id и items. Если пусто, HTTP 400.
2. `pool.connect()` получает одно соединение. В отличие от отдельных pool.query, все последующие запросы транзакции выполняются на одном client.
3. `BEGIN` начинает транзакцию (transaction — группа операций, которые должны выполняться вместе).
4. SELECT проверяет существование клиента. Если отсутствует, `ROLLBACK` и 404.
5. INSERT INTO orders создаёт строку заказа и возвращает ID.
6. Для каждой позиции `SELECT ... FOR UPDATE` блокирует товар на время транзакции. Это предотвращает ситуацию, когда два заказа одновременно покупают один и тот же остаток. Если товара нет, 404; если остатка недостаточно, 409; оба случая с ROLLBACK.
7. INSERT INTO order_items сохраняет order_id, product_id, quantity, unit_price. UPDATE products вычитает купленное количество.
8. `getOrder(client, orderId)` получает итог и позиции; `COMMIT` сохраняет все изменения; ответ 201.
9. При исключении — ROLLBACK и JSON-ошибка. `finally` вызывает client.release(), возвращая соединение в pool.

Пример: на складе 6 книг по 7000 KZT, 4 наушника по 15000 KZT. Покупаем 2 книги и 1 наушники. Итог: 2×7000 + 1×15000 = 29000 KZT. Остатки: 4 и 3. Если второй товар недоступен, ROLLBACK отменит также вставку заказа и изменения первого товара. Это необходимо для atomicity (атомарности: всё или ничего).

`getOrder(db, id)` принимает pool или client, чтобы одна функция работала и при обычном GET, и внутри транзакции. `orderSummary` — SQL-строка: JOIN связывает orders, customers, order_items; `SUM(quantity * unit_price)` вычисляет общий total; GROUP BY объединяет строки каждого заказа. Отдельный SELECT получает позиции заказа и названия товаров. `{ ...order.rows[0], items: items.rows }` объединяет свойства объекта заказа и массив items. Цена сохранена в item, поэтому обновление текущей цены продукта не меняет старый итог. `pg` возвращает NUMERIC как строку, например `"29000.00"`, чтобы не потерять точность; это валидный JSON.

### public/index.html, style.css, app.js

`index.html` содержит 4 формы; каждая кнопка вызывает функцию. `style.css` оформляет страницу; grid делает две колонки, media query — одну колонку на узком экране. `app.js` содержит следующие функции:

- `sendRequest(method, url, body)`: составляет options, если body есть — добавляет Content-Type и JSON.stringify. `await fetch(url, options)` отправляет запрос. Выводит HTTP status. Если 204, не пытается читать JSON; для остальных ответов вызывает response.json и выводит отформатированный JSON. `try/catch` ловит сетевую ошибку.
- `manage(resource, method)`: общий обработчик трёх форм CRUD. Получает ID и данные через DOM; для GET/DELETE не требует заполнения всех полей; для POST/PUT проверяет обязательные поля; для PATCH только stock. Формирует URL и передаёт данные sendRequest.
- `viewOrder()`: проверяет ID заказа и вызывает GET.
- `addItem()`: клонирует существующую HTML-строку товара, очищает поля, добавляет её в DOM. `removeItem` удаляет строку, но оставляет минимум одну.
- `placeOrder()`: собирает customer ID и массив items, отправляет POST /api/orders. Сервер всё равно перепроверяет данные — нельзя доверять только браузеру.

### requests.http, test-api.js и Compose

HTTP-файл содержит ручные запросы и примеры ошибок. `test-api.js` — вспомогательная автоматическая проверка, не часть server. `assert.equal` проверяет равенство фактического и ожидаемого, `assert.ok` — условие. Скрипт использует встроенный fetch в Node 20+, создаёт тестовые данные, проверяет статусы, остатки, суммы, rollback, старую цену, FK. При ошибке завершается с ненулевым кодом. Можно защищать с HTTP Client вместо этого скрипта.

Compose запускает PostgreSQL и Node.js; healthcheck ждёт готовности базы. Docker volume сохраняет данные. Dockerfile описывает установку зависимостей и запуск Node.js в контейнере. Эти два файла — удобный способ запуска, не требования курса. Можно без Docker через Node.js, pgAdmin и PostgreSQL.

## 5. Возможные вопросы и ответы на английском

| Question | Short answer |
|---|---|
| What is the purpose of your project? | It is a RESTful e-commerce service that manages customers, employees, products and orders. |
| How does Assignment 2 differ from Assignment 1? | The first project was a Java console application using in-memory lists. This project uses Node.js, a browser interface and a persistent PostgreSQL database. |
| Why PostgreSQL? | It supports relational data, foreign keys, constraints and transactions. Our entities have clear relationships. |
| What is a database driver? | It is a library used by an application to communicate with a database management system. We use pg. |
| What is a primary key? | A primary key uniquely identifies a row in a table. |
| What is a foreign key? | It references a key in another table and maintains referential integrity. |
| Why do you need order_items? | An order may contain multiple products and a product may appear in multiple orders. The table connects them and stores quantity and purchase price. |
| Why not store all products inside one order column? | Separate rows represent the many-to-many relationship and allow reliable querying and constraints. |
| What is the difference between PUT and PATCH? | PUT replaces all mutable fields; PATCH modifies only the supplied part. |
| What are HTTP 201 and 204? | 201 means a resource was created; 204 means a successful response without a body. |
| What is middleware? | Middleware processes requests before route handlers or handles errors. express.json parses JSON request bodies. |
| What is async/await? | It allows asynchronous operations to be written sequentially without blocking the Node.js event loop while waiting for I/O. |
| What is an SQL parameter? | A placeholder such as $1 receives a separate value and helps prevent SQL injection. |
| What is a transaction? | A set of database operations that succeeds or fails as a unit. |
| Why use a transaction for an order? | If one product is unavailable, no partial order or stock change should remain. |
| Why SELECT FOR UPDATE? | It locks the product row during the transaction to avoid concurrent orders overselling stock. |
| How do you calculate the order total? | I sum quantity multiplied by the saved unit price for all order items. |
| Why save unit_price in order_items? | Product prices may change later, but historical order totals must remain the same. |
| Why can't you delete a customer with orders? | The foreign key protects the reference from orders to customers, and the API returns 409 Conflict. |
| Does the role provide authorization? | No. It is an informational field. Authentication and access control are outside the assignment requirements. |
| What is a deployment diagram? | It shows the execution nodes, deployed artifacts and communication between them. |
| What is an ER diagram? | It shows entities, attributes, keys and relationships in the database. |
| What is a three-tier architecture? | Presentation, application logic and data storage are separate logical tiers. |
| What is JSON? | A text format for representing structured data exchanged between the client and server. |
| How do you test the API? | I can run individual requests in the HTTP Client and check responses, or run the provided HTTP test script. |
| What happens when the server restarts? | The PostgreSQL data persists; only the Node.js process restarts. |
| What are your limitations? | This is a local educational service with basic validation, no authentication or payment processing. It is not intended for public deployment. |

## 6. Демо за 5–7 минут

Сначала реально запусти проект и выполни `node test-api.js`. После этого отрепетируй действия из START_RU.md. Держи открытыми:
- браузер http://localhost:3000;
- IDE с server.js, database.sql и requests.http;
- PDF с титульным листом и двумя диаграммами;
- терминал с сервером и фактическим результатом теста.

Краткое вступление (англ.):

> This project is an e-commerce web service built with Node.js, Express and PostgreSQL. The browser sends JSON requests to the REST API. The database stores customers, employees, products, orders and order items. I use transactions when placing orders to keep the inventory consistent. I will demonstrate the CRUD operations and an order with two products.

Покажи GET/POST/PUT/DELETE для нового клиента, обновление роли сотрудника, PATCH для остатка, POST заказа, GET деталей и ошибку недостатка товара. Не удаляй демонстрационного клиента или товар до примера заказа. Если база уже содержит тестовые записи, IDs могут отличаться от примеров; проверяй List. Готовься объяснить любую строку кода и вносить маленькие изменения самостоятельно.

## 7. Ссылки на материалы преподавателя

- https://github.com/cllckn/information-and-communication-technologies/tree/main/module5
- https://github.com/cllckn/information-and-communication-technologies/tree/main/module6
- https://github.com/cllckn/information-and-communication-technologies/tree/main/assignments/assignment2
