const User = require("../models/User");

module.exports = async (req, res, next) => {
  if (!req.session.userId) return res.status(401).json({ error: "Please sign in to continue." });

  try {
    const user = await User.findById(req.session.userId).select("_id name email sampleTasksSeeded");
    if (!user) {
      return req.session.destroy((error) => {
        if (error) return next(error);
        res.clearCookie("taskdance.sid", {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
        });
        res.status(401).json({ error: "Please sign in to continue." });
      });
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
