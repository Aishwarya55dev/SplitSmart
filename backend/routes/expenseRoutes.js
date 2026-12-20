
const express = require("express");
const router = express.Router();

const {
    createExpense,
    getGroupExpenses
} = require("../controllers/expenseController");

const protect = require("../middleware/authMiddleware");

// Create a new expense
router.post("/", protect, createExpense);

// Get all expenses of a group
router.get("/group/:groupId", protect, getGroupExpenses);

module.exports = router;
