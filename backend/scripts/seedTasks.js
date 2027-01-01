require("dotenv").config();

const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");

const daysFromToday = (offset) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date;
};

const samples = [
  {
    seedKey: "plan-weekly-priorities",
    title: "Plan the week’s priorities",
    notes: "Choose the three outcomes that matter most.",
    priority: "high",
    status: "todo",
    dueDate: daysFromToday(0),
  },
  {
    seedKey: "confirm-event-logistics",
    title: "Confirm event logistics",
    notes: "Double-check the room, timing, and attendee list.",
    priority: "medium",
    status: "todo",
    dueDate: daysFromToday(-1),
  },
  {
    seedKey: "organize-reference-notes",
    title: "Organize reference notes",
    notes: "Group useful links and notes by topic.",
    priority: "low",
    status: "todo",
    dueDate: null,
  },
  {
    seedKey: "book-focus-time",
    title: "Block time for focused work",
    notes: "Reserve a quiet hour for the most important task.",
    priority: "medium",
    status: "todo",
    dueDate: daysFromToday(3),
  },
  {
    seedKey: "design-dashboard-cards",
    title: "Sketch dashboard cards",
    notes: "Explore a few layouts before choosing one.",
    priority: "high",
    status: "doing",
    dueDate: daysFromToday(1),
  },
  {
    seedKey: "review-pull-request",
    title: "Review the latest changes",
    notes: "Check responsive behavior and empty states.",
    priority: "medium",
    status: "doing",
    dueDate: daysFromToday(5),
  },
  {
    seedKey: "tidy-workspace",
    title: "Tidy the project workspace",
    notes: "Archive old drafts and keep the active folder clear.",
    priority: "low",
    status: "doing",
    dueDate: null,
  },
  {
    seedKey: "prepare-weekly-update",
    title: "Prepare a weekly progress update",
    notes: "Collect highlights, blockers, and next steps.",
    priority: "medium",
    status: "doing",
    dueDate: daysFromToday(2),
  },
  {
    seedKey: "write-release-notes",
    title: "Write release notes",
    notes: "Highlight the improvements in this release.",
    priority: "high",
    status: "done",
    dueDate: daysFromToday(-2),
  },
  {
    seedKey: "update-project-readme",
    title: "Update the project README",
    notes: "Refresh setup instructions and feature details.",
    priority: "medium",
    status: "done",
    dueDate: daysFromToday(-1),
  },
  {
    seedKey: "celebrate-small-win",
    title: "Celebrate a small win",
    notes: "Progress counts, even when it’s one step at a time.",
    priority: "low",
    status: "done",
    dueDate: null,
  },
  {
    seedKey: "clean-inbox",
    title: "Clear out the project inbox",
    notes: "Archive finished threads and flag anything needing a reply.",
    priority: "low",
    status: "done",
    dueDate: daysFromToday(-3),
  },
];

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

  await Task.init();
  const operations = samples.map(({ seedKey, ...task }) => ({
    updateOne: {
      filter: { owner: user._id, seedKey },
      update: {
        $set: { ...task, seedKey },
        $setOnInsert: { owner: user._id },
      },
      upsert: true,
    },
  }));
  const result = await Task.bulkWrite(operations);
  console.log(`Seeded ${samples.length} sample tasks (${result.upsertedCount} added, ${result.modifiedCount} refreshed).`);
}

seedTasks()
  .catch((error) => {
    console.error(`Task seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
