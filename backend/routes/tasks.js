// ROUTES: maps URLs to controller functions
const router = require("express").Router();
const c = require("../controllers/taskController");
const requireAuth = require("../middleware/requireAuth");

const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

router.use(requireAuth);
router.get("/stats", asyncRoute(c.stats));
router.get("/", asyncRoute(c.list));
router.post("/", asyncRoute(c.create));
router.put("/:id", asyncRoute(c.update));
router.delete("/:id", asyncRoute(c.remove));

module.exports = router;
