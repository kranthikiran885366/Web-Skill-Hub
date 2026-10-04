import { MongoClient } from "mongodb";

const uri = "mongodb+srv://mallela9384_db_user:cTIe0zTihsTFAVrL@cluster0.vf0obgo.mongodb.net/?appName=Cluster0";

async function run() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db("launchgrid");

  const res = await db.collection("companies").updateOne(
    { slug: "microsoft" },
    {
      $set: {
        name: "Microsoft",
        logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Microsoft_logo.svg/512px-Microsoft_logo.svg.png",
        website: "https://www.microsoft.com",
        industry: "Technology / Software / Cloud Computing / Artificial Intelligence",
        size: "221,000+ employees",
        headquarters: "Redmond, Washington, USA",
        description: "Microsoft is a global technology company that develops software, cloud computing, artificial intelligence, developer tools, enterprise solutions, and consumer products. Its technologies include Microsoft Azure, Microsoft 365, Windows, GitHub, and a broad portfolio of AI and cloud services.",
        culture: ["Growth mindset", "Diversity & Inclusion", "Customer Obsession"],
        status: "active",
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );
  console.log("Microsoft company set to active in DB. Matched:", res.matchedCount, "Modified:", res.modifiedCount);

  const activeComps = await db.collection("companies").find({ status: "active" }).toArray();
  console.log("Active companies now in DB:", activeComps.map(c => c.name));
  await client.close();
}

run().catch(console.error);
