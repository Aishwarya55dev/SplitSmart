
const express = require("express");
const router = express.Router();

const {
    createGroup,
    getGroups,
    getGroupById
} = require("../controllers/groupController");

const protect = require("../middleware/authMiddleware");

console.log("Group authentication middleware loaded");

// Create group
router.post("/", protect, createGroup);

// Get all groups
router.get("/", protect, getGroups);

// Get single group
router.get("/:id", protect, getGroupById);

module.exports = router;
