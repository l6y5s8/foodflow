const { BlobServiceClient } = require('@azure/storage-blob');

function getBlobServiceClient() {
  return BlobServiceClient.fromConnectionString(
    process.env.AZURE_STORAGE_CONNECTION_STRING
  );
}

async function uploadToBlob(buffer, originalName, mimeType) {
  const client = getBlobServiceClient();
  const containerClient = client.getContainerClient(process.env.AZURE_BLOB_CONTAINER);

  const ext = originalName.split('.').pop();
  const blobName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  await blockBlobClient.uploadData(buffer, {
    blobHTTPHeaders: { blobContentType: mimeType },
  });

  return blockBlobClient.url;
}

module.exports = { uploadToBlob };
