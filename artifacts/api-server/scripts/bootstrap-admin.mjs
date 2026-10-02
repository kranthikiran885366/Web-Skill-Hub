import bcrypt from "bcryptjs";
import { MongoClient } from "mongodb";

const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "";
const name = (process.env.ADMIN_BOOTSTRAP_NAME || "Administrator").trim();
const uri = process.env.MONGODB_URI;
const checkOnly = process.argv.includes("--check");
const resetPassword = process.argv.includes("--reset-password");

if (!uri) throw new Error("MONGODB_URI is required.");
if (checkOnly && resetPassword) throw new Error("Choose either --check or --reset-password.");
if (!checkOnly) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    throw new Error("Set ADMIN_BOOTSTRAP_EMAIL to a valid email address in the root .env file.");
  }
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("ADMIN_BOOTSTRAP_PASSWORD must be at least 12 characters and no more than 72 UTF-8 bytes.");
  }
  if (!name || name.length > 60) throw new Error("ADMIN_BOOTSTRAP_NAME must be 1-60 characters.");
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });

try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "launchgrid");
  const users = db.collection("users");

  if (checkOnly) {
    const admins = await users.find({ role: "admin" }).project({ name: 1, email: 1, passwordHash: 1, status: 1 }).toArray();
    const validNames = admins.filter((admin) => typeof admin.name === "string" && admin.name.trim().length >= 2).length;
    const validEmails = admins.filter((admin) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(admin.email || ""))).length;
    const validPasswordHashes = admins.filter((admin) => /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(String(admin.passwordHash || ""))).length;
    const enabledAdmins = admins.filter((admin) => admin.status !== "suspended").length;
    console.log(`ADMIN_ACCOUNT_COUNT=${admins.length}`);
    console.log(`ADMIN_NAME_VALID_COUNT=${validNames}`);
    console.log(`ADMIN_EMAIL_VALID_COUNT=${validEmails}`);
    console.log(`ADMIN_BCRYPT_HASH_COUNT=${validPasswordHashes}`);
    console.log(`ADMIN_NOT_SUSPENDED_COUNT=${enabledAdmins}`);
    console.log(`ADMIN_CREDENTIALS_READY=${admins.length > 0 && validNames === admins.length && validEmails === admins.length && validPasswordHashes === admins.length && enabledAdmins === admins.length}`);
  } else if (resetPassword) {
    const result = await users.updateOne(
      { email, role: "admin" },
      { $set: { passwordHash: await bcrypt.hash(password, 12), updatedAt: new Date() } },
    );
    if (result.matchedCount !== 1) {
      throw new Error("No administrator matches ADMIN_BOOTSTRAP_EMAIL. No account was changed.");
    }
    console.log("Administrator password updated. The password was hashed and not printed.");
  } else {
    const existingAdmin = await users.findOne({ role: "admin" }, { projection: { _id: 1 } });
    if (existingAdmin) {
      throw new Error("An administrator already exists. Bootstrap will not create or modify accounts.");
    }

    const existingUser = await users.findOne({ email }, { projection: { _id: 1 } });
    if (existingUser) {
      throw new Error("That email already belongs to a user. Bootstrap will not modify existing accounts.");
    }

    const now = new Date();
    await users.insertOne({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
      status: "active",
      createdAt: now,
      updatedAt: now,
    });

    console.log(`Administrator account created for ${email}. The password was hashed and not printed.`);
  }
} finally {
  await client.close();
}