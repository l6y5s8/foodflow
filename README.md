# 🍊 FoodFlow

A full-stack food delivery e-commerce app built with React 18, Node.js/Express, Azure SQL Database, and Azure Blob Storage. Deployed via Azure App Service (backend) and Azure Static Web Apps (frontend) with GitHub Actions CI/CD.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, React Router DOM, Axios, plain CSS |
| Backend | Node.js + Express, JWT auth, bcryptjs, multer |
| Database | Azure SQL Database (mssql) |
| File Storage | Azure Blob Storage |
| Deployment | Azure App Service + Azure Static Web Apps |
| CI/CD | GitHub Actions |

---

## Project Structure

```
foodflow/
├── backend/
│   ├── config/          # DB + Blob Storage clients
│   ├── controllers/     # Route handlers
│   ├── middleware/      # JWT auth + admin guard
│   ├── routes/          # Express routers
│   ├── scripts/         # migrate.js + seed.js
│   └── server.js
├── frontend/
│   ├── public/          # staticwebapp.config.json
│   └── src/
│       ├── components/  # Navbar, Footer, cards
│       ├── contexts/    # AuthContext, CartContext
│       ├── pages/       # All 11 pages
│       └── styles/      # global.css
└── .github/workflows/   # CI/CD pipelines
```

---

## Local Development

### Prerequisites
- Node.js 20+
- An Azure SQL Database instance
- (Optional) Azure Storage Account for image uploads

### Backend

```bash
cd backend
cp .env.example .env
# Fill in your DB credentials and secrets in .env
npm install
npm run db:migrate   # Create tables
npm run db:seed      # Seed 5 restaurants + 25 menu items
npm run dev          # Starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev          # Starts on http://localhost:5173
```

---

## Azure Deployment

### 1. Create Azure resources

```bash
# Resource group
az group create --name foodflow-rg --location eastus

# Azure SQL Server + Database
az sql server create --name foodflow-db-server --resource-group foodflow-rg \
  --location eastus --admin-user <user> --admin-password <password>
az sql db create --name foodflow --server foodflow-db-server \
  --resource-group foodflow-rg --tier Basic

# Allow Azure services + your IP
az sql server firewall-rule create --resource-group foodflow-rg \
  --server foodflow-db-server --name AllowAzureServices \
  --start-ip-address 0.0.0.0 --end-ip-address 0.0.0.0

# Storage Account + Blob container
az storage account create --name foodflowstorage --resource-group foodflow-rg \
  --location eastus --sku Standard_LRS
az storage container create --name food-images \
  --account-name foodflowstorage --public-access blob

# App Service (backend)
az appservice plan create --name foodflow-plan --resource-group foodflow-rg \
  --sku F1 --is-linux
az webapp create --name foodflow-backend --resource-group foodflow-rg \
  --plan foodflow-plan --runtime "NODE:20-lts"
```

### 2. Configure App Service environment variables

In Azure Portal → App Service → Configuration → Application settings, add all variables from `backend/.env.example`.

### 3. Create Azure Static Web App (frontend)

In Azure Portal → Static Web Apps → Create, link to your GitHub repo and set:
- App location: `frontend`
- Output location: `dist`

### 4. Add GitHub Secrets

| Secret | Value |
|--------|-------|
| `AZURE_PUBLISH_PROFILE` | Download from App Service → Get publish profile |
| `AZURE_STATIC_WEB_APPS_API_TOKEN` | From Static Web App → Manage deployment token |
| `VITE_API_URL` | `https://foodflow-backend.azurewebsites.net/api` |

### 5. Run migrations and seed

```bash
cd backend
# Set your production .env values
npm run db:migrate
npm run db:seed
```

### 6. Push to main

```bash
git add .
git commit -m "Initial FoodFlow deployment"
git push origin main
```

Both GitHub Actions workflows will trigger automatically.

---

## API Reference

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | — | Register new user |
| POST | `/login` | — | Login, returns JWT |
| GET | `/me` | ✓ | Get current user |

### Restaurants (`/api/restaurants`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List with `?search=&cuisine=&page=` |
| GET | `/:id` | Single restaurant |
| GET | `/:id/menu` | Menu items for restaurant |

### Menu (`/api/menu`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | — | List with `?search=&category=&page=` |
| GET | `/:id` | — | Single item |
| POST | `/` | Admin | Create item |
| PUT | `/:id` | Admin | Update item |

### Cart (`/api/cart`) — all require auth
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Get cart |
| POST | `/` | Add item `{ menu_item_id, quantity }` |
| PUT | `/:itemId` | Update quantity |
| DELETE | `/:itemId` | Remove item |
| DELETE | `/` | Clear cart |

### Orders (`/api/orders`) — all require auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/` | Place order from cart |
| GET | `/` | Order history |
| GET | `/:id` | Order detail with items |

### Upload (`/api/upload`) — admin only
| Method | Path | Description |
|--------|------|-------------|
| POST | `/image` | Upload image to Blob Storage |

---

## Features

- JWT authentication with protected routes
- Cart persisted in database (not localStorage)
- Stock validation on add-to-cart and checkout
- Order placement decrements stock and clears cart
- Search + filter on all listing pages
- Pagination (12 items per page)
- Responsive design for mobile and desktop
- Azure Blob Storage for food images
- Order status tracker (pending → preparing → out for delivery → delivered)
- Admin-only routes for content management

---

## Seed Data

5 restaurants across cuisines (Italian, Indian, Chinese, Mexican, American), each with 5 menu items across Starters, Main Course, Desserts, and Drinks categories. Prices range from $4.99 to $22.99.
