// Entry point: starts Express and connects to MongoDB
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const app = express();
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/taskdance";
const port = process.env.PORT || 5001;
const isProduction = process.env.NODE_ENV === "production";
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  throw new Error("SESSION_SECRET must be set in backend/.env.");
}

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use(session({
  name: "taskdance.sid",
  secret: sessionSecret,
  store: MongoStore.create({
    mongoUrl: mongoUri,
    collectionName: "sessions",
    ttl: 7 * 24 * 60 * 60,
  }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/tasks", require("./routes/tasks"));

mongoose
  .connect(mongoUri)
  .then(() => app.listen(port, () => console.log(`API running on port ${port}`)))
  .catch((e) => console.error("MongoDB connection failed:", e.message));

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  console.error("API request failed:", error.message);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  res.status(status).json({ error: status === 400 ? "Invalid request body." : "Something went wrong. Please try again." });
});
