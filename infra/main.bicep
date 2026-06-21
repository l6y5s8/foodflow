// main.bicep — provisions the Azure resources for Southern Spice.
// Deploy with:
//   az deployment group create --resource-group <rg-name> --template-file main.bicep --parameters @main.parameters.json

@description('Short, unique name used as a prefix for all resources (lowercase letters/numbers only).')
@minLength(3)
@maxLength(16)
param appName string = 'southernspice'

@description('Azure region for all resources.')
param location string = resourceGroup().location

@description('MongoDB connection string, for example a MongoDB Atlas mongodb+srv URI.')
@secure()
param mongoConnectionString string

@description('MongoDB database name used by the API.')
param mongoDatabaseName string = 'southern_spice'

@description('SKU for the App Service Plan hosting the API. F1 is free tier, B1 is basic/paid.')
param appServicePlanSku string = 'B1'

var storageAccountName = toLower(replace('${appName}storage', '-', ''))
var appServicePlanName = '${appName}-plan'
var apiAppName = '${appName}-api'
var staticWebAppName = '${appName}-web'
var blobContainerName = 'menu-images'

// ---------- Azure Storage (Blob container for menu images) ----------
resource storageAccount 'Microsoft.Storage/storageAccounts@2023-01-01' = {
  name: storageAccountName
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    allowBlobPublicAccess: true // images are public so the frontend can render them directly
    minimumTlsVersion: 'TLS1_2'
  }
}

resource blobService 'Microsoft.Storage/storageAccounts/blobServices@2023-01-01' = {
  parent: storageAccount
  name: 'default'
}

resource menuImagesContainer 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-01-01' = {
  parent: blobService
  name: blobContainerName
  properties: {
    publicAccess: 'Blob' // anonymous read access to blobs only, not container listing
  }
}

// ---------- App Service Plan + Web App (Node.js API) ----------
resource appServicePlan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: appServicePlanName
  location: location
  sku: {
    name: appServicePlanSku
  }
  kind: 'linux'
  properties: {
    reserved: true
  }
}

resource apiApp 'Microsoft.Web/sites@2023-12-01' = {
  name: apiAppName
  location: location
  kind: 'app,linux'
  properties: {
    serverFarmId: appServicePlan.id
    siteConfig: {
      linuxFxVersion: 'NODE|20-lts'
      appSettings: [
        { name: 'MONGODB_URI', value: mongoConnectionString }
        { name: 'MONGODB_DB_NAME', value: mongoDatabaseName }
        { name: 'BLOB_BASE_URL', value: 'https://${storageAccountName}.blob.core.windows.net/${blobContainerName}' }
        { name: 'CORS_ORIGIN', value: 'https://${staticWebAppName}.azurestaticapps.net' }
        { name: 'PORT', value: '8080' }
        { name: 'WEBSITES_PORT', value: '8080' }
      ]
    }
    httpsOnly: true
  }
}

// ---------- Static Web App (React frontend) ----------
resource staticWebApp 'Microsoft.Web/staticSites@2023-12-01' = {
  name: staticWebAppName
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {}
}

// ---------- Outputs ----------
output storageAccountBlobEndpoint string = storageAccount.properties.primaryEndpoints.blob
output apiAppUrl string = 'https://${apiApp.properties.defaultHostName}'
output staticWebAppDefaultHostname string = staticWebApp.properties.defaultHostname
