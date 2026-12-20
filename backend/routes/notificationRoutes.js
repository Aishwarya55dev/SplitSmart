
const express = require("express");
const router = express.Router();

const {
    createNotification,
    getMemberNotifications
} = require("../controllers/notificationController");

const protect = require("../middleware/authMiddleware");

// Create notification
router.post("/", protect, createNotification);

// Get member notifications
router.get("/member/:memberId", protect, getMemberNotifications);

module.exports = router;
