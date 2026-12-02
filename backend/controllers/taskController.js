// LOGIC layer: what happens for each request (CRUD + stats)
const Task = require("../models/Task");

exports.list = async (req, res) => {
  const { q, status } = req.query;
  const filter = {};
  if (status && status !== "all") filter.status = status;
  if (q) filter.title = { $regex: q, $options: "i" }; // search by title
  res.json(await Task.find(filter).sort({ createdAt: -1 }));
};

exports.create = async (req, res) => {
  try {
    res.status(201).json(await Task.create(req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const t = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!t) return res.status(404).json({ error: "Task not found" });
    res.json(t);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

exports.remove = async (req, res) => {
  const t = await Task.findByIdAndDelete(req.params.id);
  if (!t) return res.status(404).json({ error: "Task not found" });
  res.json({ ok: true });
};

exports.stats = async (_req, res) => {
  const rows = await Task.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
  const out = { todo: 0, doing: 0, done: 0 };
  rows.forEach((r) => (out[r._id] = r.n));
  res.json(out);
};
