const { MongoClient } = require("mongodb");

const client = new MongoClient("mongodb+srv://Momory:Never3436%40%40%40@kande.njmbt5t.mongodb.net/mamaison");
let db;

async function connect() {
  await client.connect();
  db = client.db("mamaison");
  console.log("🟢 Connecté à MongoDB");
}

function getDb() {
  return db;
}

module.exports = getDb;
