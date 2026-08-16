/**
 * Run once to create the admin account:
 *   node seed.js
 * Reads ADMIN_USERNAME / ADMIN_PASSWORD from .env (defaults: admin / admin123)
 */
require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const Admin = require("./models/Admin");

(async () => {
  await connectDB();

  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123";

  const existing = await Admin.findOne({ username });
  if (existing) {
    console.log(`Admin "${username}" already exists. Nothing to do.`);
    process.exit(0);
  }

  const hashed = await bcrypt.hash(password, 10);
  await Admin.create({ username, password: hashed });
  console.log(`Admin created -> username: "${username}", password: "${password}"`);
  console.log("Change this password in production!");
  process.exit(0);
})();
