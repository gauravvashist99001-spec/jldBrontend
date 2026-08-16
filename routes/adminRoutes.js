const express = require("express");
const router = express.Router();
const { login, me } = require("../controllers/adminController");
const requireAdminAuth = require("../middleware/authMiddleware");

router.post("/login", login);
router.get("/me", requireAdminAuth, me);

module.exports = router;
