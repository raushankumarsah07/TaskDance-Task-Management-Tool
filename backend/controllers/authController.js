const bcrypt = require("bcryptjs");
const Task = require("../models/Task");
const User = require("../models/User");
const { ensureSampleTasks } = require("../services/sampleTasks");

const userPayload = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
});

const startSession = (req, userId) => new Promise((resolve, reject) => {
  req.session.regenerate((error) => {
    if (error) return reject(error);
    req.session.userId = userId.toString();
    req.session.save((saveError) => saveError ? reject(saveError) : resolve());
  });
});

exports.register = async (req, res, next) => {
  const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 2 || name.length > 40) {
    return res.status(400).json({ error: "Name must be between 2 and 40 characters." });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "Password must be at least 8 characters and no more than 72 bytes." });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });

    const firstUser = await User.findOne().sort({ createdAt: 1, _id: 1 }).select("_id");
    if (firstUser?._id.equals(user._id)) {
      await Task.updateMany(
        { $or: [{ owner: { $exists: false } }, { owner: null }] },
        { $set: { owner: user._id } }
      );
    }

    await ensureSampleTasks(user);
    await startSession(req, user._id);
    res.status(201).json({ user: userPayload(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "An account with this email already exists." });
    next(error);
  }
};

exports.login = async (req, res, next) => {
  const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) return res.status(400).json({ error: "Enter your email and password." });

  try {
    const user = await User.findOne({ email }).select("+passwordHash");
    const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) return res.status(401).json({ error: "Email or password is incorrect." });

    await ensureSampleTasks(user);
    await startSession(req, user._id);
    res.json({ user: userPayload(user) });
  } catch (error) {
    next(error);
  }
};

exports.logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("taskdance.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    res.json({ ok: true });
  });
};

exports.currentUser = async (req, res, next) => {
  try {
    await ensureSampleTasks(req.user);
    res.json({ user: userPayload(req.user) });
  } catch (error) {
    next(error);
  }
};
