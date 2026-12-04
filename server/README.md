# StepMarket REST API

Отдельный сервер Express + Sequelize + PostgreSQL для варианта А («Шаг вперёд»). React-приложение не изменяется.

## Подготовка

1. Создайте PostgreSQL-базу, например `de_store`.
2. Скопируйте `.env.example` в `.env` и заполните параметры подключения.
3. Из папки `server` выполните:

```bash
npm install
npm run seed
npm run dev
```

Сервер слушает `http://localhost:5000` (или значение `PORT`). `seed` синхронизирует схему и повторно загружает исходные данные; повторный запуск не создаёт дубликаты.

## Эндпоинты

- `POST /api/auth/login` — `{ "login": "client1" }`
- `GET /api/categories`
- `GET /api/products?search=летние&categoryId=4&sort=price_asc`
- `GET /api/products/:id`
- `GET /api/orders` — заголовок `x-user-id`
- `POST /api/orders` — заголовок `x-user-id`, тело `{ "productId": 1, "quantity": 1 }`; можно передать `variantId` для списания размера.
- `PATCH /api/orders/:id` — заголовок `x-user-id`, тело `{ "status": "cancelled" }` (или другой допустимый статус).
- `DELETE /api/orders/:id` — заголовок `x-user-id`, только администратор.

Демо логины: `client1`, `client2`, `manager1`, `admin1`. Авторизация в этом учебном API выполняется по `x-user-id`, JWT/пароли не предусмотрены заданием.
