// Entry point: starts Express and connects to MongoDB
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/tasks", require("./routes/tasks"));

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/taskdance")
  .then(() =>
    app.listen(process.env.PORT || 5001, () =>
      console.log("API running on port 5001"),
    ),
  )
  .catch((e) => console.error("MongoDB connection failed:", e.message));
