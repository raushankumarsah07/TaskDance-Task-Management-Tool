// LOGIC layer: what happens for each request (CRUD + stats)
const Task = require("../models/Task");

exports.list = async (req, res) => {
  const { q, status } = req.query;
  const filter = { owner: req.user._id };
  if (typeof status === "string" && status !== "all") filter.status = status;
  if (typeof q === "string" && q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  res.json(await Task.find(filter).sort({ createdAt: -1 }));
};

exports.create = async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const { title, notes, priority, status, dueDate } = body;
    res.status(201).json(await Task.create({ owner: req.user._id, title, notes, priority, status, dueDate }));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const updates = {};
    for (const field of ["title", "notes", "priority", "status", "dueDate"]) {
      if (Object.hasOwn(body, field)) updates[field] = body[field];
    }
    const t = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!t) return res.status(404).json({ error: "Task not found" });
    res.json(t);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

exports.remove = async (req, res) => {
  const t = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!t) return res.status(404).json({ error: "Task not found" });
  res.json({ ok: true });
};

exports.stats = async (req, res) => {
  const rows = await Task.aggregate([
    { $match: { owner: req.user._id } },
    { $group: { _id: "$status", n: { $sum: 1 } } },
  ]);
  const out = { todo: 0, doing: 0, done: 0 };
  rows.forEach((r) => (out[r._id] = r.n));
  res.json(out);
};
