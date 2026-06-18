# Infrastructure — Maple & Crumb

This folder provisions everything in Azure via Bicep:

- Azure SQL Server + Database (`MenuItems`, `ContactMessages` tables created separately via `backend/src/db/schema.sql`)
- Azure Storage Account with a public `menu-images` blob container
- Azure App Service (Linux, Node 20) to host the Express API
- Azure Static Web App to host the built React frontend

## One-time setup

1. Install the Azure CLI and log in:
   ```bash
   az login
   ```

2. Create a resource group (if you don't have one):
   ```bash
   az group create --name maple-and-crumb-rg --location eastus
   ```

3. Edit `main.parameters.json` and set a real `sqlAdminLogin` and a strong `sqlAdminPassword`.

4. Deploy the resources:
   ```bash
   az deployment group create \
     --resource-group maple-and-crumb-rg \
     --template-file main.bicep \
     --parameters @main.parameters.json
   ```

5. Note the outputs (`apiAppUrl`, `staticWebAppDefaultHostname`, `sqlServerFqdn`, `storageAccountBlobEndpoint`) — you'll need these for the GitHub Actions secrets below.

6. Run the schema script against the new database (using Azure Data Studio, `sqlcmd`, or the Portal's Query Editor):
   ```bash
   sqlcmd -S <sqlServerFqdn> -d mapleandcrumbdb -U <sqlAdminLogin> -P <password> -i ../backend/src/db/schema.sql
   ```

7. Upload your food photos to the `menu-images` blob container (Portal → Storage Account → Containers → menu-images → Upload), then run the seed script locally (pointed at the Azure DB via your backend `.env`) to insert matching rows:
   ```bash
   cd ../backend
   npm run seed
   ```

## GitHub Actions secrets to set

In your GitHub repo → Settings → Secrets and variables → Actions, add:

- `AZURE_WEBAPP_PUBLISH_PROFILE` — download from the App Service (`apiAppName`) in the Azure Portal → "Get publish profile"
- `AZURE_STATIC_WEB_APPS_API_TOKEN` — from the Static Web App resource → "Manage deployment token"
- `VITE_API_BASE_URL` — the deployed API URL + `/api`, e.g. `https://mapleandcrumb-api.azurewebsites.net/api`

Once those are set, pushing to `main` will trigger both workflows in `.github/workflows/`.
