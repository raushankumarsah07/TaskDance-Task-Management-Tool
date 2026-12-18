// DATA layer: shape of a task document in MongoDB
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    seedKey: { type: String, select: false },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    notes: { type: String, trim: true, default: "" },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    status: { type: String, enum: ["todo", "doing", "done"], default: "todo" },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index(
  { owner: 1, seedKey: 1 },
  { unique: true, partialFilterExpression: { seedKey: { $type: "string" } } }
);

module.exports = mongoose.model("Task", taskSchema);
