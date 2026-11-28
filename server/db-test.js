const db = require("./src/db");

async function testConnection() {
  try {
    await db.raw("SELECT 1");
    console.log("MySQL connected successfully!");
  } catch (error) {
    console.error("Database connection failed:", error.message);
  } finally {
    await db.destroy();
  }
}

testConnection();