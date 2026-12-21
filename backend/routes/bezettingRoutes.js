const express = require("express");
const router = express.Router();

const {
    getBezetting,
    createBezetting,
    updateBezetting,
    deleteBezetting
} = require("../controllers/bezettingController");

const authenticate = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

router.get("/", authenticate, adminOnly, getBezetting);
router.post("/", authenticate, adminOnly, createBezetting);
router.put("/:id", authenticate, adminOnly, updateBezetting);
router.delete("/:id", authenticate, adminOnly, deleteBezetting);

module.exports = router;
