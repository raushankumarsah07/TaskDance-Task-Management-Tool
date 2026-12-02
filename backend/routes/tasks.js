// ROUTES: maps URLs to controller functions
const router = require("express").Router();
const c = require("../controllers/taskController");

router.get("/stats", c.stats);
router.get("/", c.list);
router.post("/", c.create);
router.put("/:id", c.update);
router.delete("/:id", c.remove);

module.exports = router;
