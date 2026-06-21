const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "southern_spice";

let clientPromise;

function getClient() {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client
      .connect()
      .then((connectedClient) => {
        console.log("Connected to MongoDB");
        return connectedClient;
      })
      .catch((err) => {
        clientPromise = null;
        console.error("MongoDB connection failed:", err.message);
        throw err;
      });
  }

  return clientPromise;
}

async function getDb() {
  const client = await getClient();
  return client.db(dbName);
}

async function getNextSequence(name) {
  const db = await getDb();
  const result = await db.collection("counters").findOneAndUpdate(
    { _id: name },
    { $inc: { value: 1 } },
    {
      upsert: true,
      returnDocument: "after",
    }
  );

  const document = result.value || result;
  return document.value;
}

module.exports = { getDb, getNextSequence };
