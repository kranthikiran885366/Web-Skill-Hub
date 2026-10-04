import { MongoClient } from "mongodb";

const uri = "mongodb+srv://mallela9384_db_user:cTIe0zTihsTFAVrL@cluster0.vf0obgo.mongodb.net/?appName=Cluster0";

async function run() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db("launchgrid");
  
  const allUsers = await db.collection("users").find({}, { projection: { name: 1, email: 1, role: 1, status: 1 } }).toArray();
  console.log("Users in DB:", allUsers);

  const res = await db.collection("users").updateOne(
    { email: "231fa04a03@gmail.com" },
    { $set: { role: "admin", status: "active" } }
  );
  console.log("Updated 231fa04a03@gmail.com to admin. Modified count:", res.modifiedCount);

  await client.close();
}

run().catch(console.error);
