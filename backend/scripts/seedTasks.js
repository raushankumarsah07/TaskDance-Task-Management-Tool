require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");
const { seedSampleTasks, sampleTaskCount } = require("../services/sampleTasks");

async function seedTasks() {
  const email = process.env.SEED_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("Set SEED_EMAIL to the email address of the account to seed.");
  if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed when NODE_ENV is production.");

  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/taskdance";
  await mongoose.connect(mongoUri);
  if (!["127.0.0.1", "localhost", "::1"].includes(mongoose.connection.host)) {
    throw new Error("Sample tasks can only be seeded into a local MongoDB instance.");
  }

  const user = await User.findOne({ email }).select("_id");
  if (!user) throw new Error("No TaskDance account matches SEED_EMAIL.");

  const result = await seedSampleTasks(user._id);
  console.log(`Seeded ${sampleTaskCount} sample tasks (${result.upsertedCount} added, ${result.modifiedCount} refreshed).`);
}

seedTasks()
  .catch((error) => {
    console.error(`Task seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
