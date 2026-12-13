const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const auth = require("../controllers/authController");
const requireAuth = require("../middleware/requireAuth");

const accountAttemptLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many account attempts. Try again in 15 minutes." },
});

router.post("/signup", accountAttemptLimit, auth.register);
router.post("/login", accountAttemptLimit, auth.login);
router.post("/logout", auth.logout);
router.get("/me", requireAuth, auth.currentUser);

module.exports = router;
