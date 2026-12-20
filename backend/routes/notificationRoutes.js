const express = require("express");
const router = express.Router();

const {
    createNotification,
    getMemberNotifications
} = require("../controllers/notificationController");

// Create a notification
router.post("/", createNotification);

// Get notifications for a member
router.get("/member/:memberId", getMemberNotifications);

module.exports = router;