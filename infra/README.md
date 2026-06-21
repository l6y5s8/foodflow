# Infrastructure — Southern Spice

This folder provisions the Azure hosting resources:

- Azure Storage Account with a public `menu-images` blob container
- Azure App Service (Linux, Node 20) to host the Express API
- Azure Static Web App to host the built React frontend

MongoDB is expected to be hosted separately, for example in MongoDB Atlas. The API reads its connection settings from `MONGODB_URI` and `MONGODB_DB_NAME`.

## One-time setup

1. Install the Azure CLI and log in:
   ```bash
   az login
   ```

2. Create a resource group if you do not have one:
   ```bash
   az group create --name southern-spice-rg --location eastus
   ```

3. Create a MongoDB Atlas cluster, database user, and network access rule. Copy the connection string.

4. Edit `main.parameters.json` and set:
   - `appName`
   - `mongoConnectionString`
   - `mongoDatabaseName`

5. Deploy the Azure resources:
   ```bash
   az deployment group create \
     --resource-group southern-spice-rg \
     --template-file main.bicep \
     --parameters @main.parameters.json
   ```

6. Note the outputs (`apiAppUrl`, `staticWebAppDefaultHostname`, `storageAccountBlobEndpoint`).

7. Seed MongoDB from your local machine:
   ```bash
   cd ../backend
   npm run seed
   ```

## GitHub Actions secrets

In your GitHub repo -> Settings -> Secrets and variables -> Actions, add:

- `AZURE_PUBLISH_PROFILE` - download from the App Service in the Azure Portal -> "Get publish profile"
- `AZURE_STATIC_WEB_APPS_API_TOKEN` - from the Static Web App resource -> "Manage deployment token"
- `VITE_API_URL` - the deployed API URL plus `/api`, for example `https://southernspice-api.azurewebsites.net/api`

Also set these App Service configuration values if you do not deploy via Bicep:

- `MONGODB_URI`
- `MONGODB_DB_NAME`
- `CORS_ORIGIN`
- `PORT`
- `WEBSITES_PORT`

Once the secrets are set, pushing to `main` will trigger the backend and frontend workflows.
