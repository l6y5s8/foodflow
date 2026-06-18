const sql = require("mssql");

const config = {
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT) || 1433,
  options: {
    encrypt: true, // required for Azure SQL
    trustServerCertificate: false,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let poolPromise;

/**
 * Returns a shared connection pool, creating it on first call.
 * Reusing one pool (instead of connecting per-request) is the
 * recommended pattern for the mssql driver.
 */
function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config)
      .connect()
      .then((pool) => {
        console.log("Connected to Azure SQL Database");
        return pool;
      })
      .catch((err) => {
        console.error("Database connection failed:", err.message);
        poolPromise = null; // allow a retry on the next request
        throw err;
      });
  }
  return poolPromise;
}

module.exports = { sql, getPool };
