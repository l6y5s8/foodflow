# Southern Spice

A small restaurant pickup-ordering demo built with React, Node.js, Express, and MongoDB.

## What It Does

- Shows a Southern Spice menu from MongoDB.
- Lets a customer add items to a cart.
- Collects name, phone, pickup time, and notes.
- Saves each order and its order items into MongoDB.

## Project Layout

```text
frontend/   React + Vite app
backend/    Express API connected to MongoDB
infra/      Azure infrastructure files from the earlier setup
```

## Local Setup

Start the backend:

```bash
cd /Users/rakeshjaddu/Downloads/foodflow/backend
npm start
```

Backend URL:

```text
http://localhost:4000/api/health
```

Start the frontend:

```bash
cd /Users/rakeshjaddu/Downloads/foodflow/frontend
npm run dev
```

Frontend URL:

```text
http://127.0.0.1:5173/
```

## Database

The backend uses MongoDB. Local secrets live in:

```text
backend/.env
```

Do not commit `.env`.

Seed the database:

```bash
cd /Users/rakeshjaddu/Downloads/foodflow/backend
npm run seed
```

Collections used by this app:

- `menuItems`
- `orders`
- `contactMessages`
- `counters`

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check |
| `GET` | `/api/menu` | Load menu items |
| `POST` | `/api/orders` | Save a pickup order |
| `GET` | `/api/orders` | List recent orders |

## Deployment Notes

For Azure deployment, set these values in Azure/GitHub secrets:

- `VITE_API_URL` for the frontend, for example `https://your-backend.azurewebsites.net/api`
- Backend app settings: `MONGODB_URI`, `MONGODB_DB_NAME`, `CORS_ORIGIN`, `PORT`

The local app is working when placing an order shows an order number and `/api/orders` lists it.
